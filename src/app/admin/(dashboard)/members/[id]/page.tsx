import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Pencil, Trash2, Mail, Phone, Calendar } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { MagicLinkCard } from "@/components/members/MagicLinkCard";
import { prisma } from "@/lib/prisma";
import { formatMoney, formatDate } from "@/lib/format";
import { reliabilityTag } from "@/lib/reliability";
import { deleteMemberAction } from "@/actions/members";

export default async function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const member = await prisma.member.findUnique({
    where: { id },
    include: {
      seats: { where: { status: "ACTIVE" }, include: { subscription: true } },
      payments: {
        include: { billingCycle: { include: { subscription: true } } },
        orderBy: { billingCycle: { cycleDate: "desc" } },
        take: 20,
      },
    },
  });

  if (!member) notFound();

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000";
  const proto = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const memberUrl = `${proto}://${host}/m/${member.token}`;

  const owed = member.payments.filter((p) => !p.paid).reduce((s, p) => s + p.amount, 0);
  const tag = reliabilityTag(member.payments);

  return (
    <>
      <Topbar title={member.name} />
      <main className="space-y-6 p-4 sm:p-6 lg:p-8">
        <Card>
          <CardBody className="pt-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <Avatar name={member.name} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-foreground">{member.name}</h2>
                    <Badge status={tag.tone === "good" ? "ACTIVE" : tag.tone === "bad" ? "CANCELLED" : "PAUSED"} label={tag.label} />
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    {member.email && (
                      <span className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" /> {member.email}
                      </span>
                    )}
                    {member.phone && (
                      <span className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5" /> {member.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" /> Joined {formatDate(member.joinedDate)}
                    </span>
                  </div>
                  {member.notes && <p className="mt-2 max-w-md text-sm text-muted">{member.notes}</p>}
                  {owed > 0 && <p className="mt-2 text-sm font-medium text-amber-400">Currently owes {formatMoney(owed)}</p>}
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <ButtonLink href={`/admin/members/${member.id}/edit`} variant="secondary" size="sm">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </ButtonLink>
                <form action={deleteMemberAction.bind(null, member.id)}>
                  <ConfirmSubmit confirmMessage={`Remove ${member.name}? This deletes their seats and payment history.`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </ConfirmSubmit>
                </form>
              </div>
            </div>

            <div className="mt-5">
              <MagicLinkCard url={memberUrl} memberName={member.name} phone={member.phone} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subscriptions</CardTitle>
          </CardHeader>
          <CardBody className="space-y-1">
            {member.seats.length === 0 && <p className="py-6 text-center text-sm text-muted">Not on any subscription yet.</p>}
            {member.seats.map((seat) => (
              <Link
                key={seat.id}
                href={`/admin/subscriptions/${seat.subscription.id}`}
                className="flex items-center justify-between rounded-xl px-2 py-2.5 hover:bg-white/5"
              >
                <span className="text-sm font-medium text-foreground">{seat.subscription.name}</span>
                <span className="text-sm text-muted">{formatMoney(seat.shareAmount, seat.subscription.currency)} / cycle</span>
              </Link>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          <CardBody className="space-y-1">
            {member.payments.length === 0 && <p className="py-6 text-center text-sm text-muted">No payment history yet.</p>}
            {member.payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl px-2 py-2.5">
                <div>
                  <p className="text-sm font-medium text-foreground">{p.billingCycle.subscription.name}</p>
                  <p className="text-xs text-muted">{formatDate(p.billingCycle.cycleDate)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{formatMoney(p.amount, p.billingCycle.subscription.currency)}</p>
                  <Badge status={p.paid ? "ACTIVE" : "PAUSED"} label={p.paid ? "Paid" : "Unpaid"} />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </main>
    </>
  );
}
