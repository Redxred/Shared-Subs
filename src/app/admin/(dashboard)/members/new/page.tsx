import { Topbar } from "@/components/layout/Topbar";
import { MemberForm } from "@/components/forms/MemberForm";
import { createMemberAction } from "@/actions/members";

export default function NewMemberPage() {
  return (
    <>
      <Topbar title="New Member" subtitle="Add someone you split a subscription with" />
      <main className="mx-auto max-w-xl p-4 sm:p-6 lg:p-8">
        <MemberForm action={createMemberAction} />
      </main>
    </>
  );
}
