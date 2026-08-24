"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { memberSelfReportPaidAction } from "@/actions/payments";

export function MemberMarkPaidButton({ token, paymentId, alreadyFlagged }: { token: string; paymentId: string; alreadyFlagged: boolean }) {
  const [flagged, setFlagged] = useState(alreadyFlagged);
  const [isPending, startTransition] = useTransition();

  if (flagged) {
    return (
      <span className="flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-300">
        <CheckCircle2 className="h-3.5 w-3.5" /> Awaiting confirmation
      </span>
    );
  }

  return (
    <button
      disabled={isPending}
      onClick={() => {
        setFlagged(true);
        startTransition(() => memberSelfReportPaidAction(token, paymentId));
      }}
      className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
    >
      Mark as paid
    </button>
  );
}
