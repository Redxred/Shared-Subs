import { formatMoney, formatDate } from "@/lib/format";

export function waLink(phone: string, message: string) {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function reminderMessage(opts: {
  memberName: string;
  subscriptionName: string;
  amount: number;
  currency: string;
  dueDate: Date | string;
}) {
  const { memberName, subscriptionName, amount, currency, dueDate } = opts;
  return `Hi ${memberName}! Friendly reminder: your ${subscriptionName} share of ${formatMoney(
    amount,
    currency
  )} is due on ${formatDate(dueDate)}. Let me know once you've sent it. Thanks! 🙌`;
}
