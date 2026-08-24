import Link from "next/link";
import { Download, MessageCircle, Clock } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { PaymentToggle } from "@/components/payments/PaymentToggle";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { formatMoney, formatDate } from "@/lib/format";
import { waLink, reminderMessage } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

type Filter = "all" | "unpaid" | "paid" | "flagged";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter: Filter = (["all", "unpaid", "paid", "flagged"].includes(status ?? "") ? status : "all") as Filter;

  const where =
    filter === "unpaid"
      ? { paid: false }
      : filter === "paid"
      ? { paid: true }
      : filter === "flagged"
      ? { paid: false, memberMarkedPaid: true }
      : {};

  const payments = await prisma.payment.findMany({
    where,
    include: { member: true, billingCycle: { include: { subscription: true } } },
    orderBy: [{ paid: "asc" }, { billingCycle: { cycleDate: "desc" } }],
    take: 100,
  });

  const tabs: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "unpaid", label: "Unpaid" },
    { key: "flagged", label: "Awaiting confirmation" },
    { key: "paid", label: "Paid" },
  ];

  return (
    <>
      <Topbar title="Payments" subtitle="Every billing cycle, per member" />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5 rounded-xl border border-border bg-surface-2 p-1">
            {tabs.map((tab) => (
              <Link
                key={tab.key}
                href={tab.key === "all" ? "/admin/payments" : `/admin/payments?status=${tab.key}`}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === tab.key ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white" : "text-muted hover:text-foreground"
                )}
              >
                {tab.label}
              </Link>
            ))}
          </div>
          <ButtonLink href="/api/export/payments" variant="secondary" size="sm">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </ButtonLink>
        </div>

        <Card>
          <CardBody className="space-y-1 pt-4">
            {payments.length === 0 && <p className="py-10 text-center text-sm text-muted">No payments match this filter.</p>}
            {payments.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 hover:bg-white/5">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={p.member.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{p.member.name}</p>
                    <p className="truncate text-xs text-muted">
                      {p.billingCycle.subscription.name} · {formatDate(p.billingCycle.cycleDate)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!p.paid && p.memberMarkedPaid && (
                    <span className="flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-1 text-[10px] font-medium text-cyan-300">
                      <Clock className="h-3 w-3" /> Says paid
                    </span>
                  )}
                  <span className="text-sm font-medium text-foreground">{formatMoney(p.amount, p.billingCycle.subscription.currency)}</span>
                  <PaymentToggle paymentId={p.id} paid={p.paid} />
                  {!p.paid && p.member.phone && (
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
      </main>
    </>
  );
}
