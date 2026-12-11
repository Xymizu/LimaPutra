import { ArrowDownRight, ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

type StatCardProps = {
  label: string
  value: string
  delta: string
  trend: "up" | "down"
}

export function StatCard({ label, value, delta, trend }: StatCardProps) {
  const Icon = trend === "up" ? ArrowUpRight : ArrowDownRight
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      <p
        className={cn(
          "mt-2 flex items-center gap-1 text-xs font-medium",
          trend === "up" ? "text-success" : "text-destructive"
        )}
      >
        <Icon className="size-3.5" />
        {delta}
      </p>
    </div>
  )
}
