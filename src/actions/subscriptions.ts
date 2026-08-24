"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { syncCycleForSubscription } from "@/lib/billing";
import { pushNotification } from "@/lib/notifications";
import { formatMoney } from "@/lib/format";
import { DEFAULT_CURRENCY } from "@/lib/constants";

const subscriptionSchema = z.object({
  name: z.string().min(1, "Name is required"),
  provider: z.string().optional(),
  fullPrice: z.coerce.number().positive("Price must be greater than 0"),
  currency: z.string().min(1).default(DEFAULT_CURRENCY),
  billingCycle: z.enum(["MONTHLY", "YEARLY"]),
  maxSeats: z.coerce.number().int().positive(),
  nextBillingDate: z.string().min(1, "Next billing date is required"),
  accountEmail: z.string().optional(),
  status: z.enum(["ACTIVE", "PAUSED", "CANCELLED"]),
  notes: z.string().optional(),
});

function parseForm(formData: FormData) {
  return subscriptionSchema.safeParse({
    name: formData.get("name"),
    provider: formData.get("provider") || undefined,
    fullPrice: formData.get("fullPrice"),
    currency: formData.get("currency") || DEFAULT_CURRENCY,
    billingCycle: formData.get("billingCycle"),
    maxSeats: formData.get("maxSeats"),
    nextBillingDate: formData.get("nextBillingDate"),
    accountEmail: formData.get("accountEmail") || undefined,
    status: formData.get("status") || "ACTIVE",
    notes: formData.get("notes") || undefined,
  });
}

export async function createSubscriptionAction(_prev: { error?: string } | undefined, formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const sub = await prisma.subscription.create({
    data: {
      ...parsed.data,
      nextBillingDate: new Date(parsed.data.nextBillingDate),
    },
  });

  await prisma.activityLog.create({
    data: { subscriptionId: sub.id, action: "SUBSCRIPTION_CREATED", detail: sub.name },
  });

  revalidatePath("/admin/subscriptions");
  redirect(`/admin/subscriptions/${sub.id}`);
}

export async function updateSubscriptionAction(
  subscriptionId: string,
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  const parsed = parseForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const previous = await prisma.subscription.findUniqueOrThrow({ where: { id: subscriptionId } });

  const sub = await prisma.subscription.update({
    where: { id: subscriptionId },
    data: { ...parsed.data, nextBillingDate: new Date(parsed.data.nextBillingDate) },
  });

  if (previous.fullPrice !== sub.fullPrice) {
    await pushNotification({
      type: "PRICE_CHANGE",
      title: `${sub.name} price changed`,
      message: `${formatMoney(previous.fullPrice, sub.currency)} → ${formatMoney(sub.fullPrice, sub.currency)}`,
      link: `/admin/subscriptions/${sub.id}`,
    });
    await prisma.activityLog.create({
      data: {
        subscriptionId: sub.id,
        action: "PRICE_CHANGED",
        detail: `${formatMoney(previous.fullPrice, sub.currency)} -> ${formatMoney(sub.fullPrice, sub.currency)}`,
      },
    });
  }

  revalidatePath("/admin/subscriptions");
  revalidatePath(`/admin/subscriptions/${subscriptionId}`);
  redirect(`/admin/subscriptions/${subscriptionId}`);
}

export async function deleteSubscriptionAction(subscriptionId: string) {
  await prisma.subscription.delete({ where: { id: subscriptionId } });
  revalidatePath("/admin/subscriptions");
  redirect("/admin/subscriptions");
}

export async function regenerateCycleAction(subscriptionId: string) {
  const sub = await prisma.subscription.findUniqueOrThrow({ where: { id: subscriptionId } });
  await syncCycleForSubscription(sub.id, sub.nextBillingDate);
  await prisma.activityLog.create({
    data: { subscriptionId: sub.id, action: "CYCLE_REGENERATED", detail: "Manual cycle refresh" },
  });
  revalidatePath(`/admin/subscriptions/${subscriptionId}`);
}
