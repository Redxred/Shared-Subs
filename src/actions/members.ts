"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const memberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().optional(),
  phone: z.string().optional(),
  notes: z.string().optional(),
});

function parseForm(formData: FormData) {
  return memberSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createMemberAction(_prev: { error?: string } | undefined, formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const member = await prisma.member.create({ data: parsed.data });
  await prisma.activityLog.create({
    data: { memberId: member.id, action: "MEMBER_ADDED", detail: member.name },
  });

  revalidatePath("/admin/members");
  redirect(`/admin/members/${member.id}`);
}

export async function updateMemberAction(
  memberId: string,
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  const parsed = parseForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  await prisma.member.update({ where: { id: memberId }, data: parsed.data });

  revalidatePath("/admin/members");
  revalidatePath(`/admin/members/${memberId}`);
  redirect(`/admin/members/${memberId}`);
}

export async function deleteMemberAction(memberId: string) {
  await prisma.member.delete({ where: { id: memberId } });
  revalidatePath("/admin/members");
  redirect("/admin/members");
}
