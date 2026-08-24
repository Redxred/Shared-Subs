"use client";

import { useActionState } from "react";
import { Card, CardBody } from "@/components/ui/Card";
import { Input, Label, Select, Textarea, FieldGroup } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DEFAULT_CURRENCY } from "@/lib/constants";

type ActionState = { error?: string } | undefined;
type ActionFn = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function SubscriptionForm({
  action,
  defaults,
  submitLabel = "Create subscription",
  cancelHref = "/admin/subscriptions",
}: {
  action: ActionFn;
  defaults?: {
    name?: string;
    provider?: string | null;
    fullPrice?: number;
    currency?: string;
    billingCycle?: string;
    maxSeats?: number;
    nextBillingDate?: string;
    accountEmail?: string | null;
    status?: string;
    notes?: string | null;
  };
  submitLabel?: string;
  cancelHref?: string;
}) {
  const [state, formAction, isPending] = useActionState(action, undefined);

  return (
    <Card>
      <CardBody className="pt-6">
        <form action={formAction}>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <FieldGroup>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Spotify Family" defaultValue={defaults?.name} required />
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="provider">Provider</Label>
              <Input id="provider" name="provider" placeholder="Spotify" defaultValue={defaults?.provider ?? ""} />
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="fullPrice">Full price</Label>
              <Input
                id="fullPrice"
                name="fullPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="1500"
                defaultValue={defaults?.fullPrice}
                required
              />
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="currency">Currency</Label>
              <Input id="currency" name="currency" defaultValue={defaults?.currency ?? DEFAULT_CURRENCY} required />
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="billingCycle">Billing cycle</Label>
              <Select id="billingCycle" name="billingCycle" defaultValue={defaults?.billingCycle ?? "MONTHLY"}>
                <option value="MONTHLY">Monthly</option>
                <option value="YEARLY">Yearly</option>
              </Select>
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="maxSeats">Max seats</Label>
              <Input id="maxSeats" name="maxSeats" type="number" min="1" defaultValue={defaults?.maxSeats ?? 6} required />
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="nextBillingDate">Next billing date</Label>
              <Input
                id="nextBillingDate"
                name="nextBillingDate"
                type="date"
                defaultValue={defaults?.nextBillingDate}
                required
              />
            </FieldGroup>
            <FieldGroup>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={defaults?.status ?? "ACTIVE"}>
                <option value="ACTIVE">Active</option>
                <option value="PAUSED">Paused</option>
                <option value="CANCELLED">Cancelled</option>
              </Select>
            </FieldGroup>
            <FieldGroup className="sm:col-span-2">
              <Label htmlFor="accountEmail">Account email / login</Label>
              <Input
                id="accountEmail"
                name="accountEmail"
                type="email"
                placeholder="family@example.com"
                defaultValue={defaults?.accountEmail ?? ""}
              />
            </FieldGroup>
            <FieldGroup className="sm:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Anything worth remembering about this plan"
                defaultValue={defaults?.notes ?? ""}
              />
            </FieldGroup>
          </div>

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
