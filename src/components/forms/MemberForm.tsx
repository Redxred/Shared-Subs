"use client";

import { useActionState } from "react";
import { Card, CardBody } from "@/components/ui/Card";
import { Input, Label, Textarea, FieldGroup } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";

type ActionState = { error?: string } | undefined;
type ActionFn = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function MemberForm({
  action,
  defaults,
  submitLabel = "Add member",
  cancelHref = "/admin/members",
}: {
  action: ActionFn;
  defaults?: { name?: string; email?: string | null; phone?: string | null; notes?: string | null };
  submitLabel?: string;
  cancelHref?: string;
}) {
  const [state, formAction, isPending] = useActionState(action, undefined);

  return (
    <Card>
      <CardBody className="pt-6">
        <form action={formAction}>
          <FieldGroup>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="Jamie Rahman" defaultValue={defaults?.name} required />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="jamie@example.com" defaultValue={defaults?.email ?? ""} />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="phone">Phone (with country code)</Label>
            <Input id="phone" name="phone" placeholder="+8801XXXXXXXXX" defaultValue={defaults?.phone ?? ""} />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" placeholder="Anything worth remembering" defaultValue={defaults?.notes ?? ""} />
          </FieldGroup>

          {state?.error && <p className="mb-4 text-sm text-rose-400">{state.error}</p>}

          <div className="flex justify-end gap-3">
            <ButtonLink href={cancelHref} variant="secondary">
              Cancel
            </ButtonLink>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : submitLabel}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
