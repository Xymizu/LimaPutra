import { StatusBadge } from "@/components/StatusBadge"
import { Separator } from "@/components/ui/separator"
import type { RecentOrder } from "@/lib/data"
import { formatRupiah } from "@/lib/format"

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

export function OrderDetail({ order }: { order: RecentOrder }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Pesanan</p>
          <h2 className="text-lg font-semibold">#{order.id}</h2>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <Separator className="my-4" />

      <Row label="Pelanggan" value={order.customer} />
      <Row label="Layanan" value={order.service} />
      <Row label="Deadline" value={order.deadline} />

      <Separator className="my-4" />

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Total</span>
        <span className="text-xl font-bold">{formatRupiah(order.amount)}</span>
      </div>
    </div>
  )
}
