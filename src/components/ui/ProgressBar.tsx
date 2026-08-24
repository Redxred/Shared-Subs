import { cn } from "@/lib/cn";

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const color =
    pct >= 100 ? "from-emerald-400 to-teal-400" : pct >= 50 ? "from-violet-500 to-fuchsia-500" : "from-amber-400 to-orange-500";
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-2", className)}>
      <div
        className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-500", color)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
