import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  trend?: { value: string; direction: "up" | "down" | "neutral" };
  className?: string;
}

export function StatCard({ label, value, hint, icon, trend, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
        {icon && (
          <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-foreground">{value}</p>
      <div className="mt-2 flex items-center gap-2">
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[0.625rem] font-medium",
              trend.direction === "up" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
              trend.direction === "down" && "bg-red-500/10 text-red-600 dark:text-red-400",
              trend.direction === "neutral" && "bg-muted text-muted-foreground",
            )}
          >
            {trend.direction === "up" && <ArrowUpRight className="size-3" />}
            {trend.direction === "down" && <ArrowDownRight className="size-3" />}
            {trend.value}
          </span>
        )}
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
