"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Bell, BellRing, CircleDollarSign, CalendarClock, TrendingUp, CheckCheck, Info } from "lucide-react";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/actions/notifications";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/cn";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

const ICONS: Record<string, React.ElementType> = {
  RENEWAL_UPCOMING: CalendarClock,
  PAYMENT_OVERDUE: CircleDollarSign,
  PRICE_CHANGE: TrendingUp,
  MEMBER_MARKED_PAID: CheckCheck,
  GENERAL: Info,
};

export function NotificationBell({ notifications }: { notifications: NotificationItem[] }) {
  const [open, setOpen] = useState(false);
  const [readOverrides, setReadOverrides] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  const items = notifications.map((n) => (readOverrides.has(n.id) ? { ...n, read: true } : n));

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-xl border border-border bg-surface-2 p-2.5 text-muted transition-colors hover:text-foreground hover:border-accent-1/40"
        aria-label="Notifications"
      >
        {unread > 0 ? <BellRing className="h-4.5 w-4.5" /> : <Bell className="h-4.5 w-4.5" />}
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-fuchsia-500 px-1 text-[10px] font-bold text-white animate-pulse-dot">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="glass animate-fade-in-up absolute right-0 z-50 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl shadow-2xl shadow-black/40 sm:w-96">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 && (
              <button
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    setReadOverrides(new Set(items.map((n) => n.id)));
                    await markAllNotificationsReadAction();
                  })
                }
                className="text-xs font-medium text-accent-1 hover:underline disabled:opacity-50"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-muted">You&apos;re all caught up.</p>
            )}
            {items.map((n) => {
              const Icon = ICONS[n.type] ?? Info;
              return (
                <Link
                  key={n.id}
                  href={n.link ?? "#"}
                  onClick={() => {
                    setOpen(false);
                    if (!n.read) {
                      setReadOverrides((prev) => new Set(prev).add(n.id));
                      startTransition(() => markNotificationReadAction(n.id));
                    }
                  }}
                  className={cn(
                    "flex gap-3 border-b border-border/60 px-4 py-3 transition-colors hover:bg-white/5 last:border-b-0",
                    !n.read && "bg-accent-1/5"
                  )}
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-accent-1">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{n.title}</p>
                    <p className="line-clamp-2 text-xs text-muted">{n.message}</p>
                    <p className="mt-1 text-[11px] text-muted/70">{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent-2" />}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
