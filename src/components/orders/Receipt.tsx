import { Separator } from "@/components/ui/separator"
import { formatRupiah } from "@/lib/format"

export type ReceiptItem = { name: string; qty: number; price: number }

export function Receipt({
  orderId,
  customer,
  items,
  method,
  paid,
  total,
}: {
  orderId: string
  customer: string
  items: ReceiptItem[]
  method: string
  paid: number
  total: number
}) {
  const isPaid = paid >= total
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          L
        </div>
        <span className="text-xs text-muted-foreground">Ledger POS</span>
      </div>

      <h2 className="mt-4 text-lg font-bold">Struk Pembayaran</h2>

      <Separator className="my-4" />

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">No. Pesanan</span>
          <span className="font-medium">#{orderId}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Pelanggan</span>
          <span className="font-medium">{customer}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Metode</span>
          <span className="font-medium">{method}</span>
        </div>
      </div>

      <Separator className="my-4" />

      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex justify-between text-sm">
            <span>
              {item.name} × {item.qty}
            </span>
            <span className="font-medium">{formatRupiah(item.qty * item.price)}</span>
          </div>
        ))}
      </div>

      <Separator className="my-4" />

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Total</span>
          <span className="font-semibold">{formatRupiah(total)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Dibayar</span>
          <span className="font-semibold">{formatRupiah(paid)}</span>
        </div>
        <div className="flex justify-between text-base">
          <span className="font-medium">Sisa</span>
          <span className="font-bold">{formatRupiah(Math.max(total - paid, 0))}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 rounded-full bg-success-soft px-3 py-1.5 text-xs font-semibold text-success">
        {isPaid ? "LUNAS" : "BELUM LUNAS"}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Terima kasih atas pesanan Anda.
      </p>
    </div>
  )
}
