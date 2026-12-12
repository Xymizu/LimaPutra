import { PackageMinus, PackagePlus, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { StockItem } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

import { isLow } from "./StockListItem"

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right font-medium break-words">{value}</span>
    </div>
  )
}

export function StockDetail({
  item,
  onEdit,
  onDelete,
  onMoveIn,
  onMoveOut,
  className,
}: {
  item: StockItem
  onEdit?: () => void
  onDelete?: () => void
  onMoveIn?: () => void
  onMoveOut?: () => void
  className?: string
}) {
  const low = isLow(item)
  return (
    <div className={cn("flex min-h-0 flex-col gap-4 rounded-xl border border-border bg-card p-5", className)}>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{item.category}</p>
            <h2 className="truncate text-lg font-semibold">{item.name}</h2>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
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
      </div>

      <div className="shrink-0 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Nilai stok</span>
          <span className="text-xl font-bold">
            {formatRupiah(item.qty * item.price)}
          </span>
        </div>

        {(onMoveIn || onMoveOut) && (
          <div className="grid grid-cols-2 gap-2">
            {onMoveIn && (
              <Button className="h-9 gap-2" onClick={onMoveIn}>
                <PackagePlus className="size-4" />
                Masuk
              </Button>
            )}
            {onMoveOut && (
              <Button variant="outline" className="h-9 gap-2" onClick={onMoveOut}>
                <PackageMinus className="size-4" />
                Keluar
              </Button>
            )}
          </div>
        )}

        {(onEdit || onDelete) && (
          <div className="flex gap-2 border-t border-border pt-4">
            {onEdit && (
              <Button variant="outline" className="h-9 flex-1 gap-2" onClick={onEdit}>
                <Pencil className="size-4" />
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                className="h-9 flex-1 gap-2 text-destructive"
                onClick={onDelete}
              >
                <Trash2 className="size-4" />
                Hapus
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
