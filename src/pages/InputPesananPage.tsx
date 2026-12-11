import { useState, type ReactNode } from "react"
import { Plus, Trash2 } from "lucide-react"

import { PageHeader } from "@/components/layout/PageHeader"
import { Receipt, type ReceiptItem } from "@/components/orders/Receipt"
import { PageToolbar } from "@/components/shared/PageToolbar"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { catalog, customers } from "@/lib/data"
import { formatRupiah } from "@/lib/format"

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

export function InputPesananPage() {
  const [customer, setCustomer] = useState(customers[0].name)
  const [orderName, setOrderName] = useState("")
  const [productId, setProductId] = useState(catalog[0].id)
  const [qty, setQty] = useState("1")
  const [items, setItems] = useState<ReceiptItem[]>([])
  const [method, setMethod] = useState("Cash")
  const [dp, setDp] = useState("0")
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [savedId, setSavedId] = useState("")

  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0)
  const paid = Math.min(Math.max(Number(dp) || 0, 0), total)
  const sisa = total - paid

  function addItem() {
    const product = catalog.find((p) => p.id === productId)
    if (!product) return
    const q = Math.max(1, Number(qty) || 1)
    setItems((prev) => [
      ...prev,
      { name: product.name, qty: q, price: product.price },
    ])
    setQty("1")
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  function submit() {
    if (items.length === 0) return
    setSavedId(String(Math.floor(Math.random() * 9000 + 1000)))
    setReceiptOpen(true)
  }

  function finish() {
    setItems([])
    setOrderName("")
    setDp("0")
    setReceiptOpen(false)
  }

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader title="Input Pesanan" subtitle="Buat pesanan baru" />

      <PageToolbar title="Input Pesanan" subtitle="Buat pesanan baru" />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card title="Pelanggan">
            <div className="space-y-1.5">
              <Label>Pelanggan</Label>
              <Select value={customer} onValueChange={setCustomer}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order-name">Nama Pesanan</Label>
              <Input
                id="order-name"
                value={orderName}
                onChange={(e) => setOrderName(e.target.value)}
                placeholder="Contoh: Spanduk toko Budi"
              />
            </div>
          </Card>

          <Card title="Detail Pesanan">
            <div className="space-y-1.5">
              <Label>Jenis Layanan</Label>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {catalog.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} — {formatRupiah(p.price)}/{p.unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="qty">Jumlah</Label>
                <Input
                  id="qty"
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>
              <Button onClick={addItem} className="h-10 gap-2">
                <Plus className="size-4" />
                Tambah Item
              </Button>
            </div>
          </Card>

          <Card title="Rincian Item">
            {items.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Belum ada item. Tambahkan layanan di atas.
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-xl bg-muted px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.qty} × {formatRupiah(item.price)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">
                      {formatRupiah(item.qty * item.price)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(i)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div>
          <div className="sticky top-8 flex flex-col gap-4">
            <Card title="Ringkasan">
              <div className="space-y-1.5">
                <Label>Metode Bayar</Label>
                <Select value={method} onValueChange={setMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Cash", "Transfer", "E-Wallet", "QRIS"].map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dp">Uang Muka</Label>
                <Input
                  id="dp"
                  type="number"
                  min={0}
                  value={dp}
                  onChange={(e) => setDp(e.target.value)}
                />
              </div>
              <Separator />
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatRupiah(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Dibayar</span>
                  <span className="font-medium">{formatRupiah(paid)}</span>
                </div>
                <div className="flex justify-between text-base">
                  <span className="font-medium">Sisa</span>
                  <span className="font-bold">{formatRupiah(sisa)}</span>
                </div>
              </div>
              <Button
                className="w-full h-11"
                onClick={submit}
                disabled={items.length === 0}
              >
                Simpan Pesanan
              </Button>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pesanan Tersimpan</DialogTitle>
          </DialogHeader>
          <Receipt
            orderId={savedId}
            customer={customer}
            items={items}
            method={method}
            paid={paid}
            total={total}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceiptOpen(false)}>
              Tutup
            </Button>
            <Button onClick={finish}>Pesanan Baru</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
