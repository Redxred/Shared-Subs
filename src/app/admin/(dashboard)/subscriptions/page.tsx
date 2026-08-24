import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { formatMoney, formatDate, relativeDueLabel } from "@/lib/format";
import { providerGradient } from "@/lib/constants";

export default async function SubscriptionsPage() {
  const subscriptions = await prisma.subscription.findMany({
    orderBy: [{ status: "asc" }, { nextBillingDate: "asc" }],
    include: {
      seats: { where: { status: "ACTIVE" }, include: { member: true } },
      cycles: { orderBy: { cycleDate: "desc" }, take: 1, include: { payments: true } },
    },
  });

  return (
    <>
      <Topbar title="Subscriptions" subtitle={`${subscriptions.length} total`} />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex justify-end">
          <ButtonLink href="/admin/subscriptions/new">
            <Plus className="h-4 w-4" /> New Subscription
          </ButtonLink>
        </div>

        {subscriptions.length === 0 ? (
          <Card>
            <CardBody className="py-16 text-center text-muted">No subscriptions yet. Add your first one.</CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {subscriptions.map((sub) => {
              const latestCycle = sub.cycles[0];
              const collected = latestCycle?.payments.filter((p) => p.paid).reduce((s, p) => s + p.amount, 0) ?? 0;
              const pct = sub.fullPrice > 0 ? (collected / sub.fullPrice) * 100 : 0;
              const filledSeats = sub.seats.length;

              return (
                <Link key={sub.id} href={`/admin/subscriptions/${sub.id}`} className="group">
                  <Card className="h-full transition-all duration-200 group-hover:border-accent-1/50 group-hover:-translate-y-0.5">
                    <CardBody className="pt-5">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${providerGradient(
                              sub.provider,
                              sub.name
                            )} text-sm font-bold text-white`}
                          >
                            {sub.name.slice(0, 1).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{sub.name}</p>
                            <p className="text-xs text-muted">{sub.provider || "—"}</p>
                          </div>
                        </div>
                        <Badge status={sub.status} />
                      </div>

                      <div className="mt-4 flex items-baseline gap-1.5">
                        <span className="text-2xl font-semibold text-foreground">{formatMoney(sub.fullPrice, sub.currency)}</span>
                        <span className="text-xs text-muted">/ {sub.billingCycle === "YEARLY" ? "yr" : "mo"}</span>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-muted">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" /> {filledSeats}/{sub.maxSeats} seats
                        </span>
                        <span className={pct >= 100 ? "text-emerald-400" : ""}>{relativeDueLabel(sub.nextBillingDate)}</span>
                      </div>

                      <div className="mt-2">
                        <ProgressBar value={pct} />
                        <p className="mt-1 text-[11px] text-muted">
                          {formatMoney(collected, sub.currency)} collected of {formatMoney(sub.fullPrice, sub.currency)} · due{" "}
                          {formatDate(sub.nextBillingDate)}
                        </p>
                      </div>

                      <div className="mt-4 flex -space-x-2">
                        {sub.seats.slice(0, 6).map((seat) => (
                          <Avatar key={seat.id} name={seat.member.name} size="sm" className="ring-2 ring-surface" />
                        ))}
                        {Array.from({ length: Math.max(0, sub.maxSeats - filledSeats) }).map((_, i) => (
                          <div
                            key={`empty-${i}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-border bg-surface-2 text-[10px] text-muted ring-2 ring-surface"
                          >
                            +
                          </div>
                        ))}
                      </div>
                    </CardBody>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
