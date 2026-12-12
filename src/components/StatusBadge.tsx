import type { OrderStatus } from "@/lib/data"
import { cn } from "@/lib/utils"

const styles: Record<OrderStatus, string> = {
  Proses: "bg-info-soft text-info",
  Selesai: "bg-success-soft text-success",
  Menunggu: "bg-warning-soft text-warning",
  "Menunggu Diambil": "bg-warning-soft text-warning",
  Batal: "bg-destructive/10 text-destructive",
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        styles[status]
      )}
    >
      {status}
    </span>
  )
}
