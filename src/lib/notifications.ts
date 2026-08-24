import { prisma } from "@/lib/prisma";
import type { NotificationTypeValue } from "@/lib/constants";

export async function pushNotification(opts: {
  type: NotificationTypeValue;
  title: string;
  message: string;
  link?: string;
}) {
  return prisma.notification.create({
    data: {
      type: opts.type,
      title: opts.title,
      message: opts.message,
      link: opts.link,
    },
  });
}

export async function unreadNotificationCount() {
  return prisma.notification.count({ where: { read: false } });
}
