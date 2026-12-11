import { Separator } from "@/components/ui/separator"
import type { StockItem } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

import { isLow } from "./StockListItem"

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

export function StockDetail({ item }: { item: StockItem }) {
  const low = isLow(item)
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{item.category}</p>
          <h2 className="text-lg font-semibold">{item.name}</h2>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-medium",
            low ? "bg-warning-soft text-warning" : "bg-success-soft text-success"
          )}
        >
          {low ? "Menipis" : "Aman"}
        </span>
      </div>

      <Separator className="my-4" />

      <Row label="Stok saat ini" value={`${item.qty} ${item.unit}`} />
      <Row label="Stok minimum" value={`${item.minQty} ${item.unit}`} />
      <Row label="Harga satuan" value={formatRupiah(item.price)} />

      <Separator className="my-4" />

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Nilai stok</span>
        <span className="text-xl font-bold">
          {formatRupiah(item.qty * item.price)}
        </span>
      </div>
    </div>
  )
}
