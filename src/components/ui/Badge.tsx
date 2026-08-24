import { cn } from "@/lib/cn";
import { STATUS_BADGE_STYLES } from "@/lib/constants";

export function Badge({ status, label, className }: { status: string; label?: string; className?: string }) {
  const style = STATUS_BADGE_STYLES[status] ?? "bg-white/10 text-foreground ring-1 ring-white/20";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        style,
        className
      )}
    >
      {label ?? status.toLowerCase()}
    </span>
  );
}
