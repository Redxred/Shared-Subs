"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  renewalWindowDays: z.coerce.number().int().min(1).max(60),
  defaultCurrency: z.string().min(1).max(6),
});

export async function updateSettingsAction(_prev: { error?: string; ok?: boolean } | undefined, formData: FormData) {
  const parsed = settingsSchema.safeParse({
    renewalWindowDays: formData.get("renewalWindowDays"),
    defaultCurrency: formData.get("defaultCurrency"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  await prisma.appSettings.upsert({
    where: { id: "singleton" },
    update: parsed.data,
    create: { id: "singleton", ...parsed.data },
  });

  revalidatePath("/admin/settings");
  return { ok: true };
}
