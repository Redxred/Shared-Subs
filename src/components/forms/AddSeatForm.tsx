"use client";

import { useActionState } from "react";
import { UserPlus } from "lucide-react";
import { addSeatAction } from "@/actions/seats";
import { Select, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export function AddSeatForm({
  subscriptionId,
  suggestedShare,
  availableMembers,
}: {
  subscriptionId: string;
  suggestedShare: number;
  availableMembers: { id: string; name: string }[];
}) {
  const [state, formAction, isPending] = useActionState(addSeatAction, undefined);

  if (availableMembers.length === 0) {
    return <p className="text-xs text-muted">Every member is already on this plan. Add a new member first.</p>;
  }

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <input type="hidden" name="subscriptionId" value={subscriptionId} />
      <div className="flex-1">
        <Select name="memberId" defaultValue="" required>
          <option value="" disabled>
            Select a member…
          </option>
          {availableMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="w-full sm:w-36">
        <Input name="shareAmount" type="number" step="0.01" min="0" defaultValue={suggestedShare} required />
      </div>
      <Button type="submit" size="sm" disabled={isPending} className="shrink-0">
        <UserPlus className="h-4 w-4" /> {isPending ? "Adding…" : "Add seat"}
      </Button>
      {state?.error && <p className="text-xs text-rose-400 sm:ml-2">{state.error}</p>}
    </form>
  );
}
