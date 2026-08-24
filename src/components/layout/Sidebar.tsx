"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { NAV_ITEMS } from "./nav-items";
import { cn } from "@/lib/cn";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface/60 backdrop-blur-xl lg:flex">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 brand-glow">
          <Sparkles className="h-4.5 w-4.5 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight text-foreground">Shared Subs</p>
          <p className="text-[11px] text-muted">Admin Portal</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-gradient-to-r from-violet-500/15 to-fuchsia-500/10 text-foreground ring-1 ring-violet-500/30"
                  : "text-muted hover:bg-white/5 hover:text-foreground"
              )}
            >
              <Icon className={cn("h-4.5 w-4.5", active && "text-accent-1")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <p className="px-1 text-[11px] text-muted">Signed in as Admin</p>
      </div>
    </aside>
  );
}
