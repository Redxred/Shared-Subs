import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { ensureFreshBilling } from "@/lib/billing";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await ensureFreshBilling();

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="lg:pl-64">
        <div className="pb-20 lg:pb-0">{children}</div>
      </div>
      <MobileNav />
    </div>
  );
}
