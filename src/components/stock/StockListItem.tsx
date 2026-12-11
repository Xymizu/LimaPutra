import { ChevronRight, Package } from "lucide-react"

import type { StockItem } from "@/lib/data"
import { cn } from "@/lib/utils"

export function isLow(stock: StockItem) {
  return stock.qty < stock.minQty
}

export function StockListItem({
  item,
  active,
  onClick,
}: {
  item: StockItem
  active?: boolean
  onClick?: () => void
}) {
  const low = isLow(item)
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left shadow-sm transition-colors hover:bg-muted/50",
        active ? "border-primary ring-1 ring-primary/30" : "border-border"
      )}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Package className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {item.category} · {item.unit}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <p className="text-sm font-semibold">
          {item.qty} {item.unit}
        </p>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-medium",
            low ? "bg-warning-soft text-warning" : "bg-success-soft text-success"
          )}
        >
          {low ? "Menipis" : "Aman"}
        </span>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </button>
  )
}
