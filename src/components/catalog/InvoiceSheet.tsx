import { useState } from "react"
import { ReceiptText, Wallet } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { formatRupiah } from "@/lib/format"

export type InvoiceItem = { name: string; qty: number; price: number }

function PaymentDialog({
  open,
  onOpenChange,
  total,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
}) {
  const [cash, setCash] = useState("")
  const change = Math.max((Number(cash) || 0) - total, 0)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Pembayaran & Kembalian</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total tagihan</span>
            <span className="font-semibold">{formatRupiah(total)}</span>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cash">Uang diterima</Label>
            <Input
              id="cash"
              type="number"
              min={0}
              value={cash}
              onChange={(e) => setCash(e.target.value)}
            />
          </div>
          <div className="flex justify-between rounded-xl bg-muted p-3 text-sm">
            <span className="text-muted-foreground">Kembalian</span>
            <span className="font-bold">{formatRupiah(change)}</span>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Konfirmasi</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SettlementDialog({
  open,
  onOpenChange,
  total,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
}) {
  const dp = Math.round(total / 2)
  const sisa = total - dp
  const [amount, setAmount] = useState(String(sisa))
  const kurang = Math.max(sisa - (Number(amount) || 0), 0)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Pelunasan</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total</span>
            <span className="font-medium">{formatRupiah(total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">DP terbayar</span>
            <span className="font-medium">{formatRupiah(dp)}</span>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settle">Jumlah pelunasan</Label>
            <Input
              id="settle"
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="flex justify-between rounded-xl bg-muted p-3">
            <span className="text-muted-foreground">Sisa</span>
            <span className="font-bold">{formatRupiah(kurang)}</span>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Lunasi</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function InvoiceSheet({
  open,
  onOpenChange,
  items,
  onClear,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: InvoiceItem[]
  onClear: () => void
}) {
  const [payOpen, setPayOpen] = useState(false)
  const [settleOpen, setSettleOpen] = useState(false)
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0)

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Invoice Multi Item</SheetTitle>
          </SheetHeader>
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4">
            {items.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Belum ada item. Tambahkan dari katalog atau kalkulator.
              </p>
            ) : (
              items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl bg-muted px-3 py-2 text-sm"
                >
                  <span>
                    {item.name} × {item.qty}
                  </span>
                  <span className="font-semibold">
                    {formatRupiah(item.qty * item.price)}
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-border p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-lg font-bold">{formatRupiah(total)}</span>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                disabled={items.length === 0}
                onClick={() => setSettleOpen(true)}
              >
                <Wallet className="size-4" />
                Pelunasan
              </Button>
              <Button
                className="flex-1 gap-2"
                disabled={items.length === 0}
                onClick={() => setPayOpen(true)}
              >
                <ReceiptText className="size-4" />
                Bayar
              </Button>
            </div>
            {items.length > 0 && (
              <button
                onClick={onClear}
                className="mt-2 w-full text-center text-xs text-muted-foreground hover:text-destructive"
              >
                Kosongkan invoice
              </button>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <PaymentDialog open={payOpen} onOpenChange={setPayOpen} total={total} />
      <SettlementDialog
        open={settleOpen}
        onOpenChange={setSettleOpen}
        total={total}
      />
    </>
  )
}
