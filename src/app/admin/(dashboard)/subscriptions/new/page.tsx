import { Topbar } from "@/components/layout/Topbar";
import { SubscriptionForm } from "@/components/forms/SubscriptionForm";
import { createSubscriptionAction } from "@/actions/subscriptions";

export default function NewSubscriptionPage() {
  return (
    <>
      <Topbar title="New Subscription" subtitle="Add a plan you're splitting with others" />
      <main className="mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
        <SubscriptionForm action={createSubscriptionAction} />
      </main>
    </>
  );
}
