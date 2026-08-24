"use client";

import { useActionState } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Label, FieldGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { updateSettingsAction } from "@/actions/settings";

export function SettingsForm({ renewalWindowDays, defaultCurrency }: { renewalWindowDays: number; defaultCurrency: string }) {
  const [state, formAction, isPending] = useActionState(updateSettingsAction, undefined);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reminders & Currency</CardTitle>
      </CardHeader>
      <CardBody>
        <form action={formAction} className="max-w-sm">
          <FieldGroup>
            <Label htmlFor="renewalWindowDays">Flag renewals due within (days)</Label>
            <Input
              id="renewalWindowDays"
              name="renewalWindowDays"
              type="number"
              min={1}
              max={60}
              defaultValue={renewalWindowDays}
              required
            />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="defaultCurrency">Default currency code</Label>
            <Input id="defaultCurrency" name="defaultCurrency" defaultValue={defaultCurrency} required />
          </FieldGroup>

          {state?.error && <p className="mb-3 text-sm text-rose-400">{state.error}</p>}
          {state?.ok && <p className="mb-3 text-sm text-emerald-400">Saved.</p>}

          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving…" : "Save settings"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
