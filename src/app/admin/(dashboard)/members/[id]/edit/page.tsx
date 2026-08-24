import { notFound } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { MemberForm } from "@/components/forms/MemberForm";
import { prisma } from "@/lib/prisma";
import { updateMemberAction } from "@/actions/members";

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const member = await prisma.member.findUnique({ where: { id } });
  if (!member) notFound();

  return (
    <>
      <Topbar title={`Edit ${member.name}`} />
      <main className="mx-auto max-w-xl p-4 sm:p-6 lg:p-8">
        <MemberForm
          action={updateMemberAction.bind(null, member.id)}
          submitLabel="Save changes"
          cancelHref={`/admin/members/${member.id}`}
          defaults={{ name: member.name, email: member.email, phone: member.phone, notes: member.notes }}
        />
      </main>
    </>
  );
}
