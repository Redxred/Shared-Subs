"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function markNotificationReadAction(id: string) {
  await prisma.notification.update({ where: { id }, data: { read: true } });
  revalidatePath("/admin");
}

export async function markAllNotificationsReadAction() {
  await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
  revalidatePath("/admin");
}
