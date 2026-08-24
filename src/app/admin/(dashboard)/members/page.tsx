import Link from "next/link";
import { Plus, Phone, Mail } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/format";
import { reliabilityTag } from "@/lib/reliability";
import { cn } from "@/lib/cn";

export default async function MembersPage() {
  const members = await prisma.member.findMany({
    orderBy: { name: "asc" },
    include: {
      seats: { where: { status: "ACTIVE" }, include: { subscription: true } },
      payments: { include: { billingCycle: true } },
    },
  });

  const toneClass: Record<string, string> = {
    good: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30",
    warn: "bg-amber-500/15 text-amber-400 ring-amber-500/30",
    bad: "bg-rose-500/15 text-rose-400 ring-rose-500/30",
    neutral: "bg-white/10 text-muted ring-white/15",
  };

  return (
    <>
      <Topbar title="Members" subtitle={`${members.length} total`} />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex justify-end">
          <ButtonLink href="/admin/members/new">
            <Plus className="h-4 w-4" /> New Member
          </ButtonLink>
        </div>

        {members.length === 0 ? (
          <Card>
            <CardBody className="py-16 text-center text-muted">No members yet. Add your first one.</CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {members.map((m) => {
              const owed = m.payments.filter((p) => !p.paid).reduce((s, p) => s + p.amount, 0);
              const tag = reliabilityTag(m.payments);
              return (
                <Link key={m.id} href={`/admin/members/${m.id}`} className="group">
                  <Card className="h-full transition-all duration-200 group-hover:border-accent-1/50 group-hover:-translate-y-0.5">
                    <CardBody className="pt-5">
                      <div className="flex items-center gap-3">
                        <Avatar name={m.name} size="lg" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{m.name}</p>
                          {m.phone && (
                            <p className="flex items-center gap-1 truncate text-xs text-muted">
                              <Phone className="h-3 w-3" /> {m.phone}
                            </p>
                          )}
                          {!m.phone && m.email && (
                            <p className="flex items-center gap-1 truncate text-xs text-muted">
                              <Mail className="h-3 w-3" /> {m.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs text-muted">{m.seats.length} subscription{m.seats.length === 1 ? "" : "s"}</span>
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium ring-1", toneClass[tag.tone])}>
                          {tag.label}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {m.seats.slice(0, 4).map((s) => (
                          <span key={s.id} className="rounded-md bg-surface-2 px-2 py-1 text-[11px] text-muted">
                            {s.subscription.name}
                          </span>
                        ))}
                        {m.seats.length > 4 && (
                          <span className="rounded-md bg-surface-2 px-2 py-1 text-[11px] text-muted">+{m.seats.length - 4}</span>
                        )}
                      </div>

                      {owed > 0 && (
                        <p className="mt-3 text-sm font-medium text-amber-400">Owes {formatMoney(owed)}</p>
                      )}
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
