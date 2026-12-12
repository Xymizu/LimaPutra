import { Separator } from "@/components/ui/separator"
import { dashboard } from "@/lib/data"
import { cn } from "@/lib/utils"

export function WeekSummary() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold">Minggu Ini</h2>
      <div className="mt-3">
        {dashboard.week.map((row, i) => (
          <div key={row.label}>
            {i > 0 && <Separator />}
            <div className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 text-sm text-muted-foreground">{row.label}</span>
              <span className={cn("shrink-0 text-sm font-semibold", row.tone)}>
                {row.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
