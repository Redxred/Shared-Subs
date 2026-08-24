export const SUBSCRIPTION_STATUSES = ["ACTIVE", "PAUSED", "CANCELLED"] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const BILLING_CYCLES = ["MONTHLY", "YEARLY"] as const;
export type BillingCycleType = (typeof BILLING_CYCLES)[number];

export const SEAT_STATUSES = ["ACTIVE", "REMOVED"] as const;
export type SeatStatusType = (typeof SEAT_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "RENEWAL_UPCOMING",
  "PAYMENT_OVERDUE",
  "PRICE_CHANGE",
  "MEMBER_MARKED_PAID",
  "GENERAL",
] as const;
export type NotificationTypeValue = (typeof NOTIFICATION_TYPES)[number];

export const STATUS_BADGE_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30",
  PAUSED: "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30",
  CANCELLED: "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30",
  REMOVED: "bg-slate-500/15 text-slate-400 ring-1 ring-slate-500/30",
};

export const PROVIDER_GRADIENTS: Record<string, string> = {
  spotify: "from-emerald-400 to-teal-500",
  netflix: "from-rose-500 to-red-600",
  claude: "from-orange-400 to-amber-500",
  chatgpt: "from-teal-400 to-cyan-500",
  openai: "from-teal-400 to-cyan-500",
  grammarly: "from-lime-400 to-green-500",
  youtube: "from-red-500 to-rose-600",
  disney: "from-blue-500 to-indigo-600",
  amazon: "from-amber-400 to-orange-500",
  default: "from-violet-500 to-fuchsia-500",
};

export function providerGradient(provider?: string | null, name?: string | null) {
  const key = (provider || name || "").toLowerCase();
  const match = Object.keys(PROVIDER_GRADIENTS).find((k) => key.includes(k));
  return PROVIDER_GRADIENTS[match ?? "default"];
}

export const DEFAULT_CURRENCY = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "BDT";
