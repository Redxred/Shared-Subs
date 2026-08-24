import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Trash2, RefreshCw, Mail, Users, Calendar, Repeat, MessageCircle } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { PaymentToggle } from "@/components/payments/PaymentToggle";
import { SeatShareEditor } from "@/components/seats/SeatShareEditor";
import { AddSeatForm } from "@/components/forms/AddSeatForm";
import { prisma } from "@/lib/prisma";
import { formatMoney, formatDate, formatDateTime } from "@/lib/format";
import { waLink, reminderMessage } from "@/lib/whatsapp";
import { providerGradient } from "@/lib/constants";
import { deleteSubscriptionAction, regenerateCycleAction } from "@/actions/subscriptions";

export default async function SubscriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [subscription, allMembers, cycles, activity] = await Promise.all([
    prisma.subscription.findUnique({
      where: { id },
      include: { seats: { where: { status: "ACTIVE" }, include: { member: true } } },
    }),
    prisma.member.findMany({ orderBy: { name: "asc" } }),
    prisma.billingCycle.findMany({
      where: { subscriptionId: id },
      orderBy: { cycleDate: "desc" },
      take: 12,
      include: { payments: { include: { member: true } } },
    }),
    prisma.activityLog.findMany({
      where: { subscriptionId: id },
      orderBy: { createdAt: "desc" },
      take: 15,
      include: { member: true },
    }),
  ]);

  if (!subscription) notFound();

  const latestCycle = cycles[0];
  const collected = latestCycle?.payments.filter((p) => p.paid).reduce((s, p) => s + p.amount, 0) ?? 0;
  const pct = subscription.fullPrice > 0 ? (collected / subscription.fullPrice) * 100 : 0;
  const suggestedShare =
    subscription.maxSeats > 0 ? Math.round((subscription.fullPrice / subscription.maxSeats) * 100) / 100 : subscription.fullPrice;
  const availableMembers = allMembers.filter((m) => !subscription.seats.some((s) => s.memberId === m.id));
  const paymentByMember = new Map(latestCycle?.payments.map((p) => [p.memberId, p]) ?? []);

  return (
    <>
      <Topbar title={subscription.name} subtitle={subscription.provider ?? undefined} />
      <main className="space-y-6 p-4 sm:p-6 lg:p-8">
        <Card>
          <CardBody className="pt-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${providerGradient(
                    subscription.provider,
                    subscription.name
                  )} text-xl font-bold text-white`}
                >
                  {subscription.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-foreground">{subscription.name}</h2>
                    <Badge status={subscription.status} />
                  </div>
                  {subscription.accountEmail && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <Mail className="h-3.5 w-3.5" /> {subscription.accountEmail}
                    </p>
                  )}
                  {subscription.notes && <p className="mt-2 max-w-md text-sm text-muted">{subscription.notes}</p>}
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <form action={regenerateCycleAction.bind(null, subscription.id)}>
                  <Button type="submit" variant="secondary" size="sm">
                    <RefreshCw className="h-3.5 w-3.5" /> Refresh cycle
                  </Button>
                </form>
                <ButtonLink href={`/admin/subscriptions/${subscription.id}/edit`} variant="secondary" size="sm">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </ButtonLink>
                <form action={deleteSubscriptionAction.bind(null, subscription.id)}>
                  <ConfirmSubmit confirmMessage={`Delete ${subscription.name}? This removes all its seats and payment history.`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </ConfirmSubmit>
                </form>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Stat icon={<Calendar className="h-4 w-4" />} label="Next billing" value={formatDate(subscription.nextBillingDate)} />
              <Stat icon={<Repeat className="h-4 w-4" />} label="Cycle" value={subscription.billingCycle === "YEARLY" ? "Yearly" : "Monthly"} />
              <Stat icon={<Users className="h-4 w-4" />} label="Seats" value={`${subscription.seats.length}/${subscription.maxSeats}`} />
              <Stat label="Full price" value={formatMoney(subscription.fullPrice, subscription.currency)} />
            </div>

            <div className="mt-6">
              <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                <span>Collected this cycle</span>
                <span>
                  {formatMoney(collected, subscription.currency)} / {formatMoney(subscription.fullPrice, subscription.currency)}
                </span>
              </div>
              <ProgressBar value={pct} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Seats & Payment Status</CardTitle>
          </CardHeader>
          <CardBody className="space-y-1">
            {subscription.seats.length === 0 && <p className="py-6 text-center text-sm text-muted">No members on this plan yet.</p>}
            {subscription.seats.map((seat) => {
              const payment = paymentByMember.get(seat.memberId);
              return (
                <div key={seat.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 hover:bg-white/5">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={seat.member.name} size="sm" />
                    <div className="min-w-0">
                      <Link href={`/admin/members/${seat.member.id}`} className="truncate text-sm font-medium text-foreground hover:text-accent-1">
                        {seat.member.name}
                      </Link>
                      <p className="truncate text-xs text-muted">{seat.member.phone || seat.member.email || "No contact info"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <SeatShareEditor seatId={seat.id} amount={seat.shareAmount} currency={subscription.currency} />
                    {payment && <PaymentToggle paymentId={payment.id} paid={payment.paid} />}
                    {payment && !payment.paid && seat.member.phone && (
                      <a
                        href={waLink(
                          seat.member.phone,
                          reminderMessage({
                            memberName: seat.member.name,
                            subscriptionName: subscription.name,
                            amount: payment.amount,
                            currency: subscription.currency,
                            dueDate: latestCycle.cycleDate,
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
              );
            })}

            <div className="mt-4 border-t border-border pt-4">
              <AddSeatForm subscriptionId={subscription.id} suggestedShare={suggestedShare} availableMembers={availableMembers} />
            </div>
          </CardBody>
        </Card>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Billing Cycle History</CardTitle>
            </CardHeader>
            <CardBody className="space-y-1">
              {cycles.length === 0 && <p className="py-6 text-center text-sm text-muted">No cycles generated yet.</p>}
              {cycles.map((cycle) => {
                const cycleCollected = cycle.payments.filter((p) => p.paid).reduce((s, p) => s + p.amount, 0);
                const cyclePct = cycle.totalAmount > 0 ? (cycleCollected / cycle.totalAmount) * 100 : 0;
                return (
                  <div key={cycle.id} className="rounded-xl px-2 py-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">{formatDate(cycle.cycleDate)}</span>
                      <span className="text-muted">
                        {formatMoney(cycleCollected, subscription.currency)} / {formatMoney(cycle.totalAmount, subscription.currency)}
                      </span>
                    </div>
                    <ProgressBar value={cyclePct} className="mt-1.5 h-1.5" />
                  </div>
                );
              })}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity Log</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              {activity.length === 0 && <p className="py-6 text-center text-sm text-muted">No activity recorded yet.</p>}
              {activity.map((log) => (
                <div key={log.id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-1" />
                  <div>
                    <p className="text-foreground">
                      {log.action.replaceAll("_", " ").toLowerCase()} {log.detail && <span className="text-muted">· {log.detail}</span>}
                    </p>
                    <p className="text-xs text-muted">{formatDateTime(log.createdAt)}</p>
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

function Stat({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-2 p-3">
      <p className="flex items-center gap-1.5 text-[11px] text-muted">
        {icon} {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}
