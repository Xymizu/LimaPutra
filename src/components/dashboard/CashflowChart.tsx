import { getChart } from "@/lib/finance"

export function CashflowChart() {
  const chart = getChart()
  const max = Math.max(1, ...chart.flatMap((d) => [d.in, d.out]))
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Arus Kas</h2>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" /> Masuk
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-destructive/40" /> Keluar
          </span>
        </div>
      </div>
      <div className="mt-6 flex h-56 items-end justify-between gap-3">
        {chart.map((d, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
            <div className="flex min-h-0 w-full flex-1 items-end justify-center gap-1">
              <div
                className="w-2.5 rounded-t bg-primary"
                style={{ height: `${(d.in / max) * 100}%` }}
              />
              <div
                className="w-2.5 rounded-t bg-destructive/40"
                style={{ height: `${(d.out / max) * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">{d.day}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
