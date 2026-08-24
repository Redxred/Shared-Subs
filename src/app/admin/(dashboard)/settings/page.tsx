import { Topbar } from "@/components/layout/Topbar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { SettingsForm } from "@/components/forms/SettingsForm";
import { getSettings } from "@/lib/settings";

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <>
      <Topbar title="Settings" subtitle="Reminder timing, currency, and account" />
      <main className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6 lg:p-8">
        <SettingsForm renewalWindowDays={settings.renewalWindowDays} defaultCurrency={settings.defaultCurrency} />

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2 text-sm text-muted">
            <p>
              In-app notifications (the bell in the top bar) fire automatically for renewals coming up, overdue
              payments, price changes, and when a member flags themselves as paid.
            </p>
            <p>
              WhatsApp reminders are click-to-chat — every unpaid member gets a WhatsApp button that opens a
              pre-filled message for you to review and send. No API key required.
            </p>
            <p>
              To wire up real email reminders later, add an API key for a provider like Resend and call it from{" "}
              <code className="rounded bg-surface-2 px-1 py-0.5">src/lib/notifications.ts</code>.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admin Account</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2 text-sm text-muted">
            <p>
              The admin password is set via the <code className="rounded bg-surface-2 px-1 py-0.5">ADMIN_PASSWORD</code>{" "}
              environment variable — update it in your <code className="rounded bg-surface-2 px-1 py-0.5">.env</code> file
              and restart the app to change it.
            </p>
          </CardBody>
        </Card>
      </main>
    </>
  );
}
