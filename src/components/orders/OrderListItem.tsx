import { ChevronRight, ClipboardList } from "lucide-react"

import { StatusBadge } from "@/components/StatusBadge"
import type { RecentOrder } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export function OrderListItem({
  order,
  active,
  onClick,
}: {
  order: RecentOrder
  active?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:bg-muted/50",
        active ? "border-primary ring-1 ring-primary/30" : "border-border"
      )}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <ClipboardList className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          Pesanan #{order.id} · {order.customer}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {order.service} · {order.date} · Deadline {order.deadline}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <p className="text-sm font-semibold">{formatRupiah(order.amount)}</p>
        <StatusBadge status={order.status} />
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </button>
  )
}
