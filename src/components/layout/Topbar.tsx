import { LogOut } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/actions/auth";
import { NotificationBell } from "./NotificationBell";

export async function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">{title}</h1>
        {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <NotificationBell
          notifications={notifications.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() }))}
        />
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-xl border border-border bg-surface-2 p-2.5 text-muted transition-colors hover:text-rose-400 hover:border-rose-500/40"
            aria-label="Log out"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </header>
  );
}
