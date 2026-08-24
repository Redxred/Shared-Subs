import { notFound } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { SubscriptionForm } from "@/components/forms/SubscriptionForm";
import { prisma } from "@/lib/prisma";
import { updateSubscriptionAction } from "@/actions/subscriptions";

export default async function EditSubscriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const subscription = await prisma.subscription.findUnique({ where: { id } });
  if (!subscription) notFound();

  return (
    <>
      <Topbar title={`Edit ${subscription.name}`} />
      <main className="mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
        <SubscriptionForm
          action={updateSubscriptionAction.bind(null, subscription.id)}
          submitLabel="Save changes"
          cancelHref={`/admin/subscriptions/${subscription.id}`}
          defaults={{
            name: subscription.name,
            provider: subscription.provider,
            fullPrice: subscription.fullPrice,
            currency: subscription.currency,
            billingCycle: subscription.billingCycle,
            maxSeats: subscription.maxSeats,
            nextBillingDate: subscription.nextBillingDate.toISOString().slice(0, 10),
            accountEmail: subscription.accountEmail,
            status: subscription.status,
            notes: subscription.notes,
          }}
        />
      </main>
    </>
  );
}
