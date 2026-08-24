"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function setPaymentStatusAction(paymentId: string, paid: boolean) {
  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      paid,
      paidDate: paid ? new Date() : null,
      memberMarkedPaid: paid ? true : false,
    },
    include: { billingCycle: true, member: true },
  });

  await prisma.activityLog.create({
    data: {
      subscriptionId: payment.billingCycle.subscriptionId,
      memberId: payment.memberId,
      action: paid ? "PAYMENT_MARKED_PAID" : "PAYMENT_MARKED_UNPAID",
      detail: payment.member.name,
    },
  });

  revalidatePath("/admin/payments");
  revalidatePath(`/admin/subscriptions/${payment.billingCycle.subscriptionId}`);
  revalidatePath(`/admin/members/${payment.memberId}`);
  revalidatePath("/admin");
}

export async function setPaymentMethodNoteAction(paymentId: string, methodNote: string) {
  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: { methodNote },
    include: { billingCycle: true },
  });
  revalidatePath(`/admin/subscriptions/${payment.billingCycle.subscriptionId}`);
}

/** Member self-report from the /m/[token] view — flags for admin confirmation, doesn't count as paid yet. */
export async function memberSelfReportPaidAction(token: string, paymentId: string) {
  const member = await prisma.member.findUnique({ where: { token } });
  if (!member) throw new Error("Invalid link");

  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment || payment.memberId !== member.id) throw new Error("Not your payment");

  await prisma.payment.update({ where: { id: paymentId }, data: { memberMarkedPaid: true } });

  const { pushNotification } = await import("@/lib/notifications");
  await pushNotification({
    type: "MEMBER_MARKED_PAID",
    title: `${member.name} says they've paid`,
    message: "Awaiting your confirmation.",
    link: "/admin/payments",
  });

  revalidatePath(`/m/${token}`);
  revalidatePath("/admin/payments");
}
