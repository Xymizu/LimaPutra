import { ChevronRight, ClipboardList, Clock } from "lucide-react"

import { PaymentBadge } from "@/components/PaymentBadge"
import { StatusBadge } from "@/components/StatusBadge"
import type { RecentOrder } from "@/lib/data"
import { deadlineLabel, deadlineStatus } from "@/lib/deadline"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

function deadlineStyle(deadline: string) {
  const status = deadlineStatus(deadline)
  if (status === "today") return "bg-destructive/10 text-destructive"
  if (status === "tomorrow") return "bg-warning-soft text-warning"
  return "bg-muted text-muted-foreground"
}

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
        <p className="flex min-w-0 items-center gap-1.5 text-xs">
          <span className="min-w-0 truncate text-muted-foreground">
            {order.service} · {order.date}
          </span>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
              deadlineStyle(order.deadline)
            )}
          >
            <Clock className="size-2.5" />
            {deadlineLabel(order.deadline)}
          </span>
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <p className="text-sm font-semibold">{formatRupiah(order.amount)}</p>
        <div className="flex flex-wrap items-center justify-end gap-1">
          <PaymentBadge order={order} />
          <StatusBadge status={order.status} />
        </div>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </button>
  )
}
