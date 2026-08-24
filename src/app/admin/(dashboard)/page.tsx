import Link from "next/link";
import { Layers, Wallet, AlertTriangle, CalendarClock, ArrowRight, MessageCircle } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { prisma } from "@/lib/prisma";
import { formatMoney, formatDate, relativeDueLabel, daysUntil } from "@/lib/format";
import { waLink, reminderMessage } from "@/lib/whatsapp";
import { DEFAULT_CURRENCY } from "@/lib/constants";

export default async function DashboardPage() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const in7 = new Date(today);
  in7.setDate(in7.getDate() + 7);

  const [subscriptions, overduePayments, memberCount] = await Promise.all([
    prisma.subscription.findMany({ orderBy: { nextBillingDate: "asc" } }),
    prisma.payment.findMany({
      where: { paid: false, billingCycle: { cycleDate: { lt: today } } },
      include: { billingCycle: { include: { subscription: true } }, member: true },
      orderBy: { billingCycle: { cycleDate: "asc" } },
      take: 8,
    }),
    prisma.member.count(),
  ]);

  const activeSubs = subscriptions.filter((s) => s.status === "ACTIVE");
  const monthlyOutgoing = activeSubs.reduce(
    (sum, s) => sum + (s.billingCycle === "YEARLY" ? s.fullPrice / 12 : s.fullPrice),
    0
  );
  const upcoming = activeSubs.filter((s) => s.nextBillingDate <= in7).slice(0, 6);

  const pendingCollectionAgg = await prisma.payment.aggregate({
    where: { paid: false },
    _sum: { amount: true },
  });
  const pendingCollection = pendingCollectionAgg._sum.amount ?? 0;

  return (
    <>
      <Topbar title="Dashboard" subtitle={`${memberCount} members across ${activeSubs.length} active subscriptions`} />

      <main className="space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Active Subscriptions"
            value={activeSubs.length}
            icon={<Layers className="h-5 w-5" />}
            accent="violet"
          />
          <StatCard
            label="Monthly Outgoing"
            value={formatMoney(monthlyOutgoing, DEFAULT_CURRENCY)}
            icon={<Wallet className="h-5 w-5" />}
            accent="cyan"
            hint="Normalized to a monthly figure"
          />
          <StatCard
            label="Pending Collection"
            value={formatMoney(pendingCollection, DEFAULT_CURRENCY)}
            icon={<AlertTriangle className="h-5 w-5" />}
            accent="amber"
            hint="Across all unpaid shares"
          />
          <StatCard
            label="Renewals in 7 Days"
            value={upcoming.length}
            icon={<CalendarClock className="h-5 w-5" />}
            accent="emerald"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Upcoming Renewals</CardTitle>
              <Link href="/admin/subscriptions" className="flex items-center gap-1 text-xs font-medium text-accent-1 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardBody className="space-y-1">
              {upcoming.length === 0 && <p className="py-6 text-center text-sm text-muted">Nothing due in the next 7 days.</p>}
              {upcoming.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/admin/subscriptions/${sub.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={sub.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{sub.name}</p>
                      <p className="text-xs text-muted">{formatDate(sub.nextBillingDate)}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-medium text-foreground">{formatMoney(sub.fullPrice, sub.currency)}</span>
                    <span
                      className={
                        daysUntil(sub.nextBillingDate) <= 2
                          ? "text-[11px] font-medium text-rose-400"
                          : "text-[11px] text-muted"
                      }
                    >
                      {relativeDueLabel(sub.nextBillingDate)}
                    </span>
                  </div>
                </Link>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Overdue Payments</CardTitle>
              <Link href="/admin/payments" className="flex items-center gap-1 text-xs font-medium text-accent-1 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardBody className="space-y-1">
              {overduePayments.length === 0 && (
                <p className="py-6 text-center text-sm text-muted">No overdue payments. Nice.</p>
              )}
              {overduePayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={p.member.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{p.member.name}</p>
                      <p className="truncate text-xs text-muted">{p.billingCycle.subscription.name}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">{formatMoney(p.amount, p.billingCycle.subscription.currency)}</p>
                      <Badge status="CANCELLED" label={relativeDueLabel(p.billingCycle.cycleDate)} />
                    </div>
                    {p.member.phone && (
                      <a
                        href={waLink(
                          p.member.phone,
                          reminderMessage({
                            memberName: p.member.name,
                            subscriptionName: p.billingCycle.subscription.name,
                            amount: p.amount,
                            currency: p.billingCycle.subscription.currency,
                            dueDate: p.billingCycle.cycleDate,
                          })
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400 transition-colors hover:bg-emerald-500/25"
                        title="Send WhatsApp reminder"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </main>
    </>
  );
}
