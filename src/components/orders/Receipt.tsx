import { useState } from "react"

import { Separator } from "@/components/ui/separator"
import { formatRupiah } from "@/lib/format"
import { readImage } from "@/lib/image"
import { getSettings, saveSettings } from "@/lib/settings"

export type StockConsumption = { stockId: string; perUnit: number }

export type ReceiptItem = {
  name: string
  qty: number
  price: number
  personal?: number
  consumptions?: StockConsumption[]
}

export function Receipt({
  orderId,
  customer,
  orderName,
  size,
  note,
  items,
  method,
  paid,
  total,
}: {
  orderId: string
  customer: string
  orderName?: string
  size?: string
  note?: string
  items: ReceiptItem[]
  method: string
  paid: number
  total: number
}) {
  const isPaid = paid >= total
  const { receipt } = getSettings()
  const [stamp, setStamp] = useState(receipt.stamp ?? "")

  function persistStamp(value: string) {
    const settings = getSettings()
    saveSettings({ ...settings, receipt: { ...settings.receipt, stamp: value } })
  }

  function onStampChange(file?: File) {
    if (!file) return
    void readImage(file, 600, 0.9).then((url) => {
      setStamp(url)
      persistStamp(url)
    })
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          L
        </div>
        <span className="text-xs text-muted-foreground">LIMA PUTRA</span>
      </div>

      <h2 className="mt-4 text-lg font-bold">Struk Pembayaran</h2>

      <Separator className="my-4" />

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">No. Pesanan</span>
          <span className="font-medium">#{orderId}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted-foreground">Pelanggan</span>
          <span className="min-w-0 text-right font-medium break-words">{customer}</span>
        </div>
        {orderName && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Pesanan</span>
            <span className="text-right font-medium">{orderName}</span>
          </div>
        )}
        {size && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Ukuran</span>
            <span className="font-medium">{size}</span>
          </div>
        )}
        {note && receipt.showNote && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Catatan</span>
            <span className="text-right font-medium">{note}</span>
          </div>
        )}
        {receipt.showMethod && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Metode</span>
            <span className="font-medium">{method}</span>
          </div>
        )}
      </div>

      <Separator className="my-4" />

      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex justify-between gap-3 text-sm">
            <span className="min-w-0 break-words">
              {item.name} × {item.qty}
            </span>
            <span className="shrink-0 font-medium">{formatRupiah(item.qty * item.price)}</span>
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

      <div className="mt-5 flex flex-col items-center gap-1.5">
        {receipt.showStamp && (
          <>
            <div className="flex h-24 w-36 items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 p-2">
              {stamp ? (
                <img src={stamp} alt="Stempel" className="max-h-20 max-w-32 object-contain" />
              ) : (
                <span className="text-center text-[10px] leading-tight text-muted-foreground">
                  Ruang Stempel
                  <br />
                  / Tanda Tangan
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <label className="cursor-pointer text-primary hover:underline">
                {stamp ? "Ganti gambar" : "Insert gambar stempel"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onStampChange(e.target.files?.[0])}
                />
              </label>
              {stamp && (
                <button
                  type="button"
                  onClick={() => {
                    setStamp("")
                    persistStamp("")
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  Hapus
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        {receipt.footerText || "Terima kasih atas pesanan Anda."}
      </p>
    </div>
  )
}
