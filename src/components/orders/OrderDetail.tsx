import { useState } from "react"
import { Printer } from "lucide-react"

import { StatusBadge } from "@/components/StatusBadge"
import { PaymentBadge } from "@/components/PaymentBadge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import type { OrderStatus, RecentOrder } from "@/lib/data"
import { deadlineLabel } from "@/lib/deadline"
import { formatRupiah } from "@/lib/format"
import { getPaid } from "@/lib/orders"
import { printReceipt } from "@/lib/receipt"
import { cn } from "@/lib/utils"

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right font-medium break-words">{value}</span>
    </div>
  )
}

const steps = ["Diterima", "Diproses", "Selesai", "Diambil"]

const statusList: OrderStatus[] = [
  "Menunggu",
  "Proses",
  "Menunggu Diambil",
  "Selesai",
  "Batal",
]

export function OrderDetail({
  order,
  onStatusChange,
  onPaidChange,
  className,
}: {
  order: RecentOrder
  onStatusChange?: (status: OrderStatus) => void
  onPaidChange?: (paid: number) => void
  className?: string
}) {
  const initials = order.customer
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
  const stepIndex =
    order.status === "Selesai"
      ? 3
      : order.status === "Menunggu Diambil"
        ? 2
        : order.status === "Proses"
          ? 1
          : 0
  const paid = getPaid(order)
  const [unpaidWarn, setUnpaidWarn] = useState(false)

  function handleStatusChange(next: OrderStatus) {
    if (next === "Selesai" && paid < order.amount) {
      setUnpaidWarn(true)
      return
    }
    onStatusChange?.(next)
  }

  return (
    <div className={cn("flex flex-col gap-4 rounded-xl border border-border bg-card p-5", className)}>
      <div className="shrink-0 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Pesanan</p>
          <h2 className="text-lg font-semibold">#{order.id}</h2>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {onStatusChange && (
        <div className="space-y-1.5">
          <Label>Ubah Status</Label>
          <Select
            value={order.status}
            onValueChange={(v) => handleStatusChange(v as OrderStatus)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusList.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex items-center gap-3 rounded-xl border border-border bg-muted p-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-semibold text-primary">
          {initials}
        </div>
        <div>
          <p className="font-medium">{order.customer}</p>
          <p className="text-xs text-muted-foreground">Pelanggan</p>
        </div>
      </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
      <div className="rounded-xl border border-border">
        <div className="px-3">
          <Row label="Layanan" value={order.service} />
          <Separator />
          {order.note && (
            <>
              <Row label="Konsep" value={order.note} />
              <Separator />
            </>
          )}
          <Row label="Tanggal" value={order.date} />
          <Separator />
          <Row label="Deadline" value={deadlineLabel(order.deadline)} />
        </div>
      </div>

      {order.status !== "Batal" && (
        <div className="rounded-xl border border-border bg-muted p-3">
          <p className="mb-3 text-xs font-medium text-muted-foreground">Progres Produksi</p>
          <ol className="flex flex-col gap-3">
            {steps.map((step, i) => {
              const done = i <= stepIndex
              return (
                <li key={step} className="flex items-center gap-3 text-sm">
                  <span
                    className={
                      "flex size-2.5 shrink-0 rounded-full " +
                      (done ? "bg-primary" : "bg-border")
                    }
                  />
                  <span className={done ? "font-medium" : "text-muted-foreground"}>
                    {step}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      )}

      <div className="rounded-xl border border-border p-3">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-sm font-medium">Pembayaran</span>
          <PaymentBadge order={order} />
        </div>
        <div className="flex items-center justify-between py-1 text-sm">
          <span className="text-muted-foreground">Total</span>
          <span className="font-semibold">{formatRupiah(order.amount)}</span>
        </div>
        <div className="flex items-center justify-between py-1 text-sm">
          <span className="text-muted-foreground">Dibayar</span>
          <span className="font-medium">{formatRupiah(paid)}</span>
        </div>
        <Separator className="my-1" />
        <div className="flex items-center justify-between py-1 text-sm">
          <span className="text-muted-foreground">Sisa</span>
          <span className="font-semibold text-destructive">
            {formatRupiah(order.amount - paid)}
          </span>
        </div>
        {onPaidChange && paid < order.amount && (
          <Button
            className="mt-2 w-full"
            onClick={() => onPaidChange(order.amount)}
          >
            Tandai Lunas
          </Button>
        )}
      </div>
      </div>

      <Button
        variant="outline"
        className="w-full shrink-0 gap-2"
        onClick={() => printReceipt(order)}
      >
        <Printer className="size-4" />
        Cetak Struk
      </Button>

      <Dialog open={unpaidWarn} onOpenChange={setUnpaidWarn}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Customer Belum Lunas</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Pesanan #{order.id} belum lunas, sisa{" "}
            <span className="font-semibold text-destructive">
              {formatRupiah(order.amount - paid)}
            </span>
            . Tetap tandai selesai?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUnpaidWarn(false)}>
              Batal
            </Button>
            <Button
              onClick={() => {
                setUnpaidWarn(false)
                onStatusChange?.("Selesai")
              }}
            >
              Tetap Selesaikan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
