import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkline } from "@/components/admin/sparkline";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  trend?: number[];
}

/** Metric card: label, big value, hint, delta chip and a soft sparkline. */
export function StatCard({ label, value, hint, trend }: StatCardProps) {
  const series = trend && trend.length >= 2 ? trend : undefined;

  let delta: number | null = null;
  if (series) {
    const first = series[0];
    const last = series[series.length - 1];
    const base = Math.abs(first) || 1;
    delta = ((last - first) / base) * 100;
  }
  const positive = (delta ?? 0) >= 0;
  const Arrow = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className="gap-0 overflow-hidden rounded-2xl py-0">
      <CardContent className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          {delta !== null && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
                positive
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-destructive/15 text-destructive",
              )}
            >
              <Arrow className="size-3" />
              {Math.abs(Math.round(delta))}%
            </span>
          )}
        </div>

        <div className="flex items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="text-3xl font-semibold tracking-tight tabular-nums">{value}</div>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          </div>
          {series && (
            <Sparkline
              data={series}
              area
              className={cn("h-12 w-28 shrink-0", positive ? "text-emerald-500" : "text-destructive")}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
