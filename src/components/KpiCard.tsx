import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  trend?: { value: string; positive?: boolean };
  icon: LucideIcon;
  accent?: "primary" | "accent" | "success" | "warning";
}

const accentStyles: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  primary: "bg-primary/10 text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning-foreground",
};

export function KpiCard({ label, value, hint, trend, icon: Icon, accent = "accent" }: KpiCardProps) {
  return (
    <Card className="p-5 bg-gradient-card border-border/60 shadow-soft hover:shadow-elegant transition-base group">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="text-3xl font-semibold text-foreground tracking-tight">{value}</p>
          {(hint || trend) && (
            <div className="flex items-center gap-2 pt-1">
              {trend && (
                <span className={cn(
                  "text-xs font-medium px-1.5 py-0.5 rounded",
                  trend.positive ? "text-success bg-success/10" : "text-destructive bg-destructive/10"
                )}>
                  {trend.positive ? "↑" : "↓"} {trend.value}
                </span>
              )}
              {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
            </div>
          )}
        </div>
        <div className={cn("h-11 w-11 rounded-xl flex items-center justify-center transition-base group-hover:scale-105", accentStyles[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
