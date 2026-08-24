import { notFound } from "next/navigation";
import { Sparkles, CalendarClock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { MemberMarkPaidButton } from "@/components/members/MemberMarkPaidButton";
import { prisma } from "@/lib/prisma";
import { formatMoney, formatDate, relativeDueLabel } from "@/lib/format";

// Live payment status, never prerender/cache this per-member page.
export const dynamic = "force-dynamic";

export default async function MemberViewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const member = await prisma.member.findUnique({
    where: { token },
    include: {
      seats: { where: { status: "ACTIVE" }, include: { subscription: true } },
      payments: {
        include: { billingCycle: { include: { subscription: true } } },
        orderBy: { billingCycle: { cycleDate: "desc" } },
        take: 30,
      },
    },
  });

  if (!member) notFound();

  const latestBySubscription = new Map<string, (typeof member.payments)[number]>();
  for (const p of member.payments) {
    const subId = p.billingCycle.subscriptionId;
    if (!latestBySubscription.has(subId)) latestBySubscription.set(subId, p);
  }

  const totalOwed = [...latestBySubscription.values()].filter((p) => !p.paid).reduce((s, p) => s + p.amount, 0);

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center gap-2 text-muted">
          <Sparkles className="h-4 w-4 text-accent-1" />
          <span className="text-xs font-medium">Shared Subs · Your Portal</span>
        </div>

        <div className="glass animate-fade-in-up mb-6 rounded-2xl p-6 text-center">
          <Avatar name={member.name} size="lg" className="mx-auto" />
          <h1 className="mt-3 text-xl font-semibold text-foreground">Hey, {member.name.split(" ")[0]}</h1>
          <p className="mt-1 text-sm text-muted">Here&apos;s what you&apos;re on and what you owe</p>
          {totalOwed > 0 ? (
            <p className="mt-4 text-3xl font-bold gradient-text">{formatMoney(totalOwed)}</p>
          ) : (
            <p className="mt-4 text-lg font-medium text-emerald-400">You&apos;re all settled up 🎉</p>
          )}
          {totalOwed > 0 && <p className="text-xs text-muted">total currently due</p>}
        </div>

        <div className="space-y-3">
          {member.seats.length === 0 && (
            <div className="glass rounded-2xl p-6 text-center text-sm text-muted">You&apos;re not on any subscription yet.</div>
          )}
          {member.seats.map((seat) => {
            const payment = latestBySubscription.get(seat.subscriptionId);
            return (
              <div key={seat.id} className="glass animate-fade-in-up rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{seat.subscription.name}</p>
                    <p className="text-xs text-muted">{seat.subscription.provider}</p>
                  </div>
                  {payment && <Badge status={payment.paid ? "ACTIVE" : "PAUSED"} label={payment.paid ? "Paid" : "Unpaid"} />}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-foreground">{formatMoney(seat.shareAmount, seat.subscription.currency)}</p>
                    {payment && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                        <CalendarClock className="h-3 w-3" /> {formatDate(payment.billingCycle.cycleDate)} ·{" "}
                        {relativeDueLabel(payment.billingCycle.cycleDate)}
                      </p>
                    )}
                  </div>
                  {payment && !payment.paid && (
                    <MemberMarkPaidButton token={token} paymentId={payment.id} alreadyFlagged={payment.memberMarkedPaid} />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {member.payments.length > 0 && (
          <div className="glass animate-fade-in-up mt-6 rounded-2xl p-5">
            <p className="mb-3 text-sm font-semibold text-foreground">Payment history</p>
            <div className="space-y-2">
              {member.payments.slice(0, 10).map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <span className="text-muted">
                    {p.billingCycle.subscription.name} · {formatDate(p.billingCycle.cycleDate)}
                  </span>
                  <span className={p.paid ? "text-emerald-400" : "text-muted"}>
                    {formatMoney(p.amount, p.billingCycle.subscription.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-[11px] text-muted">
          This is your private link — don&apos;t share it. Payments you mark here are confirmed by the admin.
        </p>
      </div>
    </div>
  );
}
