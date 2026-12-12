import type { RecentOrder } from "@/lib/data"
import { getPaid } from "@/lib/orders"
import { cn } from "@/lib/utils"

export function PaymentBadge({ order, className }: { order: RecentOrder; className?: string }) {
  const paid = getPaid(order)
  const lunas = paid >= order.amount
  const partial = !lunas && paid > 0
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        lunas
          ? "bg-success-soft text-success"
          : partial
            ? "bg-warning-soft text-warning"
            : "bg-destructive/10 text-destructive",
        className
      )}
    >
      {lunas ? "Lunas" : partial ? "DP" : "Belum Bayar"}
    </span>
  )
}
