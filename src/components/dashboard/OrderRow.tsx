import { ClipboardList } from "lucide-react"

import { StatusBadge } from "@/components/StatusBadge"
import type { RecentOrder } from "@/lib/data"
import { deadlineLabel } from "@/lib/deadline"
import { formatRupiah } from "@/lib/format"

export function OrderRow({ order }: { order: RecentOrder }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <ClipboardList className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          Pesanan #{order.id} · {order.customer}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {order.service} · Deadline {deadlineLabel(order.deadline)}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <p className="text-sm font-semibold">{formatRupiah(order.amount)}</p>
        <StatusBadge status={order.status} />
      </div>
    </div>
  )
}
