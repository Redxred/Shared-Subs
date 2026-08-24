"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { syncCycleForSubscription } from "@/lib/billing";

const addSeatSchema = z.object({
  subscriptionId: z.string().min(1),
  memberId: z.string().min(1, "Pick a member"),
  shareAmount: z.coerce.number().min(0, "Share can't be negative"),
});

export async function addSeatAction(_prev: { error?: string } | undefined, formData: FormData) {
  const parsed = addSeatSchema.safeParse({
    subscriptionId: formData.get("subscriptionId"),
    memberId: formData.get("memberId"),
    shareAmount: formData.get("shareAmount"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const { subscriptionId, memberId, shareAmount } = parsed.data;

  const existing = await prisma.seat.findUnique({
    where: { subscriptionId_memberId: { subscriptionId, memberId } },
  });
  if (existing) {
    await prisma.seat.update({ where: { id: existing.id }, data: { status: "ACTIVE", shareAmount } });
  } else {
    await prisma.seat.create({ data: { subscriptionId, memberId, shareAmount } });
  }

  const sub = await prisma.subscription.findUniqueOrThrow({ where: { id: subscriptionId } });
  await syncCycleForSubscription(subscriptionId, sub.nextBillingDate);

  const member = await prisma.member.findUniqueOrThrow({ where: { id: memberId } });
  await prisma.activityLog.create({
    data: { subscriptionId, memberId, action: "SEAT_ADDED", detail: member.name },
  });

  revalidatePath(`/admin/subscriptions/${subscriptionId}`);
  revalidatePath(`/admin/members/${memberId}`);
  return { error: undefined };
}

export async function updateSeatShareAction(seatId: string, shareAmount: number) {
  const seat = await prisma.seat.update({ where: { id: seatId }, data: { shareAmount } });
  const sub = await prisma.subscription.findUniqueOrThrow({ where: { id: seat.subscriptionId } });
  await syncCycleForSubscription(seat.subscriptionId, sub.nextBillingDate);
  revalidatePath(`/admin/subscriptions/${seat.subscriptionId}`);
}

export async function removeSeatAction(seatId: string) {
  const seat = await prisma.seat.update({ where: { id: seatId }, data: { status: "REMOVED" } });
  const member = await prisma.member.findUnique({ where: { id: seat.memberId } });
  await prisma.activityLog.create({
    data: {
      subscriptionId: seat.subscriptionId,
      memberId: seat.memberId,
      action: "SEAT_REMOVED",
      detail: member?.name,
    },
  });
  revalidatePath(`/admin/subscriptions/${seat.subscriptionId}`);
  revalidatePath(`/admin/members/${seat.memberId}`);
}
