import { prisma } from "@/lib/prisma";
import { pushNotification } from "@/lib/notifications";
import { getSettings } from "@/lib/settings";
import { formatMoney, formatDate } from "@/lib/format";
import type { Subscription, Seat } from "@/generated/prisma/client";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function advanceBillingDate(date: Date, cycle: string) {
  const next = new Date(date);
  if (cycle === "YEARLY") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

/** Recently-created guard so dashboard visits don't spam duplicate notifications. */
async function alreadyNotifiedRecently(link: string, type: string, hours = 20) {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  const existing = await prisma.notification.findFirst({
    where: { link, type, createdAt: { gte: since } },
  });
  return !!existing;
}

/**
 * Ensures a BillingCycle + per-member Payment rows exist for a subscription's
 * given cycle date, based on its currently active seats. Safe to call repeatedly:
 * updates amounts for not-yet-paid payments (covers admin price/share edits) and
 * adds rows for newly added seats, without touching already-paid rows.
 */
export async function syncCycleForSubscription(subscriptionId: string, cycleDate: Date) {
  const seats = await prisma.seat.findMany({
    where: { subscriptionId, status: "ACTIVE" },
  });

  let cycle = await prisma.billingCycle.findUnique({
    where: { subscriptionId_cycleDate: { subscriptionId, cycleDate } },
  });

  const sub = await prisma.subscription.findUniqueOrThrow({ where: { id: subscriptionId } });

  if (!cycle) {
    cycle = await prisma.billingCycle.create({
      data: { subscriptionId, cycleDate, totalAmount: sub.fullPrice },
    });
  } else {
    await prisma.billingCycle.update({ where: { id: cycle.id }, data: { totalAmount: sub.fullPrice } });
  }

  for (const seat of seats) {
    const existing = await prisma.payment.findUnique({
      where: { billingCycleId_memberId: { billingCycleId: cycle.id, memberId: seat.memberId } },
    });
    if (!existing) {
      await prisma.payment.create({
        data: { billingCycleId: cycle.id, memberId: seat.memberId, amount: seat.shareAmount },
      });
    } else if (!existing.paid && existing.amount !== seat.shareAmount) {
      await prisma.payment.update({ where: { id: existing.id }, data: { amount: seat.shareAmount } });
    }
  }

  return cycle;
}

/** Rolls over any subscriptions whose nextBillingDate has arrived, and raises notifications. */
export async function rolloverDueSubscriptions() {
  const today = startOfToday();
  const due = await prisma.subscription.findMany({
    where: { status: "ACTIVE", nextBillingDate: { lte: today } },
  });

  for (const sub of due) {
    await syncCycleForSubscription(sub.id, sub.nextBillingDate);
    const advanced = advanceBillingDate(sub.nextBillingDate, sub.billingCycle);
    await prisma.subscription.update({ where: { id: sub.id }, data: { nextBillingDate: advanced } });
    await prisma.activityLog.create({
      data: {
        subscriptionId: sub.id,
        action: "CYCLE_ROLLED_OVER",
        detail: `New cycle billed, next due ${formatDate(advanced)}`,
      },
    });
  }
}

/** Raises (deduped) in-app notifications for renewals due soon and unpaid overdue cycles. */
export async function refreshNotifications() {
  const settings = await getSettings();
  const today = startOfToday();
  const windowEnd = new Date(today);
  windowEnd.setDate(windowEnd.getDate() + settings.renewalWindowDays);

  const upcoming = await prisma.subscription.findMany({
    where: { status: "ACTIVE", nextBillingDate: { gte: today, lte: windowEnd } },
  });
  for (const sub of upcoming) {
    const link = `/admin/subscriptions/${sub.id}`;
    if (await alreadyNotifiedRecently(link, "RENEWAL_UPCOMING")) continue;
    await pushNotification({
      type: "RENEWAL_UPCOMING",
      title: `${sub.name} renews soon`,
      message: `${formatMoney(sub.fullPrice, sub.currency)} due on ${formatDate(sub.nextBillingDate)}.`,
      link,
    });
  }

  const overduePayments = await prisma.payment.findMany({
    where: { paid: false, billingCycle: { cycleDate: { lt: today } } },
    include: { billingCycle: { include: { subscription: true } }, member: true },
  });
  const bySub = new Map<string, typeof overduePayments>();
  for (const p of overduePayments) {
    const key = p.billingCycle.subscriptionId;
    bySub.set(key, [...(bySub.get(key) ?? []), p]);
  }
  for (const [subId, payments] of bySub) {
    const sub = payments[0].billingCycle.subscription;
    const link = `/admin/subscriptions/${subId}`;
    if (await alreadyNotifiedRecently(link, "PAYMENT_OVERDUE")) continue;
    const names = payments.map((p) => p.member.name).join(", ");
    await pushNotification({
      type: "PAYMENT_OVERDUE",
      title: `${payments.length} unpaid on ${sub.name}`,
      message: `Still owed by: ${names}.`,
      link,
    });
  }
}

export async function ensureFreshBilling() {
  await rolloverDueSubscriptions();
  await refreshNotifications();
}

export type { Subscription, Seat };
