import { pockets } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export function PocketCard() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="text-base font-semibold">Pocket</h2>
      <div className="mt-4 space-y-3">
        {pockets.map((pocket) => (
          <div key={pocket.label} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <span
                className={cn(
                  "size-2.5 rounded-full",
                  pocket.tone === "personal"
                    ? "bg-pocket-personal"
                    : "bg-pocket-business"
                )}
              />
              {pocket.label}
            </span>
            <span className="text-sm font-semibold">
              {formatRupiah(pocket.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
