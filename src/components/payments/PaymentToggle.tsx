"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { setPaymentStatusAction } from "@/actions/payments";
import { cn } from "@/lib/cn";

export function PaymentToggle({ paymentId, paid: initialPaid }: { paymentId: string; paid: boolean }) {
  const [paid, setPaid] = useState(initialPaid);
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        const next = !paid;
        setPaid(next);
        startTransition(() => setPaymentStatusAction(paymentId, next));
      }}
      className={cn(
        "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-60",
        paid
          ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25"
          : "bg-surface-2 text-muted ring-1 ring-border hover:text-foreground hover:ring-accent-1/40"
      )}
    >
      <span
        className={cn(
          "flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors",
          paid ? "border-emerald-400 bg-emerald-400" : "border-muted"
        )}
      >
        {paid && <Check className="h-2.5 w-2.5 text-surface" strokeWidth={3} />}
      </span>
      {paid ? "Paid" : "Unpaid"}
    </button>
  );
}
