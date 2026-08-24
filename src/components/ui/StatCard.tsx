import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  icon,
  accent = "violet",
  hint,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  accent?: "violet" | "emerald" | "amber" | "rose" | "cyan";
  hint?: string;
}) {
  const accents: Record<string, string> = {
    violet: "from-violet-500/20 to-fuchsia-500/10 text-violet-300",
    emerald: "from-emerald-500/20 to-teal-500/10 text-emerald-300",
    amber: "from-amber-500/20 to-orange-500/10 text-amber-300",
    rose: "from-rose-500/20 to-pink-500/10 text-rose-300",
    cyan: "from-cyan-500/20 to-sky-500/10 text-cyan-300",
  };

  return (
    <div className="animate-fade-in-up rounded-2xl border border-border bg-surface/70 p-5 backdrop-blur-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
        </div>
        {icon && (
          <div className={cn("rounded-xl bg-gradient-to-br p-2.5", accents[accent])}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
