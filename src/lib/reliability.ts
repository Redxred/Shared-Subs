type PaymentLike = { paid: boolean; paidDate: Date | null; billingCycle: { cycleDate: Date } };

export function reliabilityTag(payments: PaymentLike[]): { label: string; tone: "good" | "warn" | "bad" | "neutral" } {
  const settled = payments.filter((p) => p.paid && p.paidDate);
  if (settled.length < 2) return { label: "New", tone: "neutral" };

  const onTime = settled.filter((p) => p.paidDate! <= new Date(p.billingCycle.cycleDate.getTime() + 3 * 86400000));
  const ratio = onTime.length / settled.length;

  if (ratio >= 0.85) return { label: "Always on time", tone: "good" };
  if (ratio >= 0.5) return { label: "Mostly on time", tone: "warn" };
  return { label: "Usually late", tone: "bad" };
}
