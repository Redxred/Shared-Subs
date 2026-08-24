"use client";

import { useState, useTransition } from "react";
import { Pencil, Check, X, Trash2 } from "lucide-react";
import { updateSeatShareAction, removeSeatAction } from "@/actions/seats";
import { formatMoney } from "@/lib/format";

export function SeatShareEditor({
  seatId,
  amount,
  currency,
}: {
  seatId: string;
  amount: number;
  currency: string;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(amount);
  const [isPending, startTransition] = useTransition();

  if (!editing) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-medium text-foreground">{formatMoney(amount, currency)}</span>
        <button
          onClick={() => setEditing(true)}
          className="rounded-md p-1 text-muted transition-colors hover:text-accent-1"
          aria-label="Edit share"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => startTransition(() => removeSeatAction(seatId))}
          disabled={isPending}
          className="rounded-md p-1 text-muted transition-colors hover:text-rose-400"
          aria-label="Remove seat"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <input
        autoFocus
        type="number"
        step="0.01"
        min="0"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="w-20 rounded-lg border border-accent-1/50 bg-surface-2 px-2 py-1 text-sm outline-none"
      />
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await updateSeatShareAction(seatId, value);
            setEditing(false);
          })
        }
        className="rounded-md p-1 text-emerald-400 hover:bg-emerald-500/15"
        aria-label="Save"
      >
        <Check className="h-3.5 w-3.5" />
      </button>
      <button onClick={() => setEditing(false)} className="rounded-md p-1 text-muted hover:bg-white/5" aria-label="Cancel">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
