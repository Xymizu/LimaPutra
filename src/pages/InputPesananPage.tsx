import { useEffect, useRef, useState } from "react"
import {
  Calculator,
  Check,
  CreditCard,
  Landmark,
  Minus,
  Package,
  Plus,
  QrCode,
  Trash2,
  Wallet,
} from "lucide-react"

import { CalculatorDialog } from "@/components/catalog/CalculatorDialog"

import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { Receipt, type ReceiptItem, type StockConsumption } from "@/components/orders/Receipt"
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
import { getCatalog, type CatalogItem } from "@/lib/catalog"
import { getCustomers, recordCustomerOrder, type Customer } from "@/lib/customers"
import type { RecentOrder, StockItem } from "@/lib/data"
import { isoToday } from "@/lib/deadline"
import { formatRupiah } from "@/lib/format"
import { getOrders, nextOrderId, saveOrders, todayLabel } from "@/lib/orders"
import { printReceipt } from "@/lib/receipt"
import { consumeStock, getStock } from "@/lib/stock"
import { cn } from "@/lib/utils"

const productTabs = ["Semua Bahan", "Hitungan m²", "Lembar & Pcs"] as const
type ProductTab = (typeof productTabs)[number]

type PayMode = "lunas" | "dp" | "nanti"

const payMethods = [
  { id: "Tunai", icon: Wallet, hint: "Cash kasar" },
  { id: "QRIS", icon: QrCode, hint: "Scan instan" },
  { id: "Transfer", icon: Landmark, hint: "Rek. bank" },
  { id: "Kartu", icon: CreditCard, hint: "Debit/Kredit" },
] as const

function Card({
  title,
  children,
  footer,
  className,
}: {
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("flex min-h-0 flex-col rounded-xl border border-border bg-card", className)}>
      <h2 className="shrink-0 border-b border-border px-4 py-3 text-base font-semibold">
        {title}
      </h2>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      {footer && (
        <div className="shrink-0 border-t border-border p-4">{footer}</div>
      )}
    </section>
  )
}

export function InputPesananPage() {
  const [catalogItems] = useState<CatalogItem[]>(getCatalog)
  const [stockItems] = useState<StockItem[]>(getStock)
  const [category, setCategory] = useState("Semua")
  const [tab, setTab] = useState<ProductTab>("Semua Bahan")
  const [customerList] = useState<Customer[]>(getCustomers)
  const [customerType, setCustomerType] = useState<"umum" | "reseller">("umum")
  const [resellerId, setResellerId] = useState(
    () => getCustomers().find((c) => c.role === "reseller")?.id ?? ""
  )
  const [guestName, setGuestName] = useState("")
  const [guestPhone, setGuestPhone] = useState("")
  const [concept, setConcept] = useState("")
  const [deadline, setDeadline] = useState(isoToday)
  const [items, setItems] = useState<ReceiptItem[]>([])
  const [discount, setDiscount] = useState("0")
  const [payMode, setPayMode] = useState<PayMode>("lunas")
  const [cash, setCash] = useState("")
  const [method, setMethod] = useState("Tunai")
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [savedId, setSavedId] = useState("")
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null)
  const [chosen, setChosen] = useState<number[]>([])
  const [calcOpen, setCalcOpen] = useState(false)
  const [hasDesign, setHasDesign] = useState(true)
  const [designFee, setDesignFee] = useState("")
  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [dragY, setDragY] = useState(0)
  const dragStart = useRef<number | null>(null)

  function onHandleDown(e: React.PointerEvent) {
    dragStart.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onHandleMove(e: React.PointerEvent) {
    if (dragStart.current === null) return
    setDragY(Math.max(0, e.clientY - dragStart.current))
  }

  function onHandleUp() {
    if (dragStart.current !== null && dragY > 120) setInvoiceOpen(false)
    dragStart.current = null
    setDragY(0)
  }

  useEffect(() => {
    if (!invoiceOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [invoiceOpen])

  const categories = ["Semua", ...Array.from(new Set(catalogItems.map((c) => c.category)))]
  const stockMap = new Map(stockItems.map((s) => [s.id, s]))
  const filtered = catalogItems.filter((c) => {
    const matchCategory = category === "Semua" || c.category === category
    const matchTab =
      tab === "Semua Bahan"
        ? true
        : tab === "Hitungan m²"
          ? c.unit === "m²"
          : c.unit !== "m²"
    return matchCategory && matchTab
  })

  const itemsSubtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0)
  const designFeeValue = hasDesign ? 0 : Math.max(Number(designFee) || 0, 0)
  const subtotal = itemsSubtotal + designFeeValue
  const disc = Math.min(Math.max(Number(discount) || 0, 0), subtotal)
  const total = subtotal - disc
  const invoiceItems =
    designFeeValue > 0
      ? [...items, { name: "Jasa Desain", qty: 1, price: designFeeValue }]
      : items
  const paid =
    payMode === "lunas"
      ? total
      : payMode === "dp"
        ? Math.min(Math.max(Number(cash) || 0, 0), total)
        : 0
  const sisa = total - paid
  const personalTotal = items.reduce((sum, item) => sum + (item.personal ?? 0), 0)

  const resellers = customerList.filter((c) => c.role === "reseller")
  const reseller = resellers.find((c) => c.id === resellerId) ?? resellers[0]
  const invoiceCustomer =
    customerType === "reseller"
      ? (reseller?.name ?? "Reseller")
      : guestName.trim() || "Pelanggan Umum"

  function isSelected(item: CatalogItem) {
    return items.some((i) => i.name.startsWith(item.name))
  }

  function addLine(
    name: string,
    price: number,
    personal = 0,
    consumptions: StockConsumption[] = []
  ) {
    setItems((prev) => {
      const idx = prev.findIndex((p) => p.name === name)
      if (idx >= 0) {
        return prev.map((p, i) =>
          i === idx
            ? { ...p, qty: p.qty + 1, personal: (p.personal ?? 0) + personal }
            : p
        )
      }
      return [...prev, { name, qty: 1, price, personal, consumptions }]
    })
  }

  function openProduct(item: CatalogItem) {
    setSelectedItem(item)
    setChosen([])
  }

  function toggleItem(item: CatalogItem) {
    if (isSelected(item)) {
      setItems((prev) => prev.filter((p) => !p.name.startsWith(item.name)))
    } else {
      openProduct(item)
    }
  }

  function confirmOptions() {
    if (!selectedItem) return
    const opts = selectedItem.options.filter((_, i) => chosen.includes(i))
    const extra = opts.reduce((sum, o) => sum + o.price, 0)
    const name =
      selectedItem.name +
      (opts.length ? ` (${opts.map((o) => o.name).join(", ")})` : "")
    const unitPrice = selectedItem.price + extra
    const cut =
      selectedItem.cutType === "percent"
        ? (unitPrice * selectedItem.cutValue) / 100
        : selectedItem.cutValue
    const consumptions: StockConsumption[] = []
    for (const link of selectedItem.stockLinks) {
      if (link.stockId && link.perUnit > 0) {
        consumptions.push({ stockId: link.stockId, perUnit: link.perUnit })
      }
    }
    for (const opt of opts) {
      for (const link of opt.stockLinks) {
        if (link.stockId && link.perUnit > 0) {
          consumptions.push({ stockId: link.stockId, perUnit: link.perUnit })
        }
      }
    }
    addLine(name, unitPrice, cut, consumptions)
    setSelectedItem(null)
  }

  function updateQty(index: number, delta: number) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, qty: Math.max(1, item.qty + delta) } : item
      )
    )
  }

  function submit() {
    if (items.length === 0) return
    if (customerType === "umum" && !guestName.trim()) return
    const newId = nextOrderId()
    const today = todayLabel()
    const customerId = recordCustomerOrder(
      {
        customerId: customerType === "reseller" ? reseller?.id : undefined,
        name: invoiceCustomer,
        phone: guestPhone.trim() || undefined,
        role: customerType,
      },
      total
    )
    const order: RecentOrder = {
      id: newId,
      customer: invoiceCustomer,
      customerId,
      service: invoiceItems.map((i) => i.name).join(", "),
      date: today,
      deadline: deadline || isoToday(),
      amount: total,
      status: "Menunggu",
      note: concept.trim() || undefined,
      paid,
      paidAt: paid > 0 ? today : undefined,
      method,
      personalTotal,
      items: invoiceItems.map((i) => ({
        name: i.name,
        qty: i.qty,
        price: i.price,
        personal: i.personal || undefined,
      })),
    }
    saveOrders([order, ...getOrders()])
    consumeStock(
      items.flatMap((i) =>
        (i.consumptions ?? []).map((c) => ({ stockId: c.stockId, qty: i.qty * c.perUnit }))
      )
    )
    setSavedId(newId)
    setInvoiceOpen(false)
    setReceiptOpen(true)
    void printReceipt(order)
  }

  function finish() {
    setItems([])
    setGuestName("")
    setGuestPhone("")
    setConcept("")
    setDeadline(isoToday())
    setDiscount("0")
    setCash("")
    setPayMode("lunas")
    setHasDesign(true)
    setDesignFee("")
    setInvoiceOpen(false)
    setReceiptOpen(false)
  }

  return (
    <PageLayout
      header={
        <>
          <PageTopBar className="lg:hidden">
            <PageHeader title="Kasir POS" subtitle="Buat pesanan baru" />
          </PageTopBar>

          <PageToolbar title="Kasir POS" subtitle="Buat pesanan baru" />
        </>
      }
      fill
    >

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0 lg:overflow-y-auto">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Jelajahi Kategori</h2>
              <Button
                variant="outline"
                className="h-10 gap-2"
                onClick={() => setCalcOpen(true)}
              >
                <Calculator className="size-4" />
                Kalkulator m²
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors",
                    category === c
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  )}
                >
                  <Package className="size-4 shrink-0" />
                  <span className="truncate">{c}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1 rounded-lg border border-border p-1">
              {productTabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    "rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                    tab === t
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {filtered.length} produk tersedia
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => {
              const selected = isSelected(item)
              const linked = item.stockLinks
                .map((l) => stockMap.get(l.stockId))
                .filter((s): s is StockItem => Boolean(s))
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex flex-col rounded-xl border bg-card p-3 transition-colors",
                    selected ? "border-primary ring-1 ring-primary/30" : "border-border"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item)}
                    aria-label={selected ? "Hapus dari pesanan" : "Pilih item"}
                    className={cn(
                      "flex size-5 items-center justify-center rounded border",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-card"
                    )}
                  >
                    {selected && <Check className="size-3" />}
                  </button>

                  <div className="my-3 flex h-24 items-center justify-center overflow-hidden rounded-lg bg-muted">
                    {item.image ? (
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Package className="size-9 text-muted-foreground" />
                    )}
                  </div>

                  <p className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</p>
                  <p className="mt-1 text-sm font-bold text-primary">
                    {formatRupiah(item.price)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      / {item.unit}
                    </span>
                  </p>

                  {linked.map((stock) => (
                    <p key={stock.id} className="mt-1 text-xs text-muted-foreground">
                      Stok {stock.name}:{" "}
                      <span className={stock.qty < stock.minQty ? "font-semibold text-warning" : ""}>
                        {stock.qty} {stock.unit}
                      </span>
                    </p>
                  ))}

                  <div className="mt-3">
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => openProduct(item)}
                    >
                      Pesan
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:min-h-0">
          <div
            className={cn(
              "flex flex-col gap-4 lg:h-full lg:min-h-0",
              "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 max-lg:max-h-[88svh] max-lg:overflow-x-hidden max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:rounded-t-[20px] max-lg:border-t max-lg:border-border max-lg:bg-background max-lg:p-4 max-lg:pb-8 max-lg:shadow-soft max-lg:transition-transform",
              invoiceOpen
                ? "max-lg:translate-y-0"
                : "max-lg:invisible max-lg:translate-y-full"
            )}
            style={{
              transform: invoiceOpen && dragY ? `translateY(${dragY}px)` : undefined,
            }}
          >
            <button
              type="button"
              aria-label="Geser ke bawah untuk menutup"
              onPointerDown={onHandleDown}
              onPointerMove={onHandleMove}
              onPointerUp={onHandleUp}
              onPointerCancel={onHandleUp}
              className="flex h-6 w-full touch-none items-center justify-center pb-1 lg:hidden"
            >
              <span className="h-1.5 w-10 rounded-full bg-muted-foreground/30" />
            </button>
            <Card
              title="Invoice"
              className="lg:flex-1 lg:min-h-0"
              footer={
                <Button
                  className="h-12 w-full"
                  disabled={
                    items.length === 0 ||
                    (customerType === "umum" && !guestName.trim())
                  }
                  onClick={submit}
                >
                  Proses Order & Cetak Nota
                </Button>
              }
            >
              <div className="space-y-3 pr-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {items.length} item dalam pesanan
                  </span>
                  <button
                    type="button"
                    onClick={() => setItems([])}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    Kosongkan
                  </button>
                </div>

                <div className="space-y-1.5">
                  <Label>Tipe Pelanggan</Label>
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1">
                    {(
                      [
                        ["umum", "Pelanggan Umum"],
                        ["reseller", "Reseller"],
                      ] as const
                    ).map(([type, label]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setCustomerType(type)}
                        className={cn(
                          "rounded-lg px-2 py-2 text-sm font-medium transition-colors",
                          customerType === type
                            ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                            : "text-muted-foreground"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {customerType === "reseller" ? (
                  resellers.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Belum ada reseller. Tambahkan di halaman Pelanggan.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <div className="space-y-1.5">
                        <Label>Nama Reseller</Label>
                        <Select value={resellerId} onValueChange={setResellerId}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {resellers.map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {reseller && (
                        <div className="grid grid-cols-2 gap-2">
                          <Input value={reseller.phone} readOnly className="bg-muted" />
                          <Input value={reseller.address} readOnly className="bg-muted" />
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="guest-name">Nama Pelanggan</Label>
                      <Input
                        id="guest-name"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Nama pelanggan"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="guest-phone">
                        No. WA{" "}
                        <span className="font-normal text-muted-foreground">(opsional)</span>
                      </Label>
                      <Input
                        id="guest-phone"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="08xx-xxxx-xxxx"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="concept">
                    Konsep{" "}
                    <span className="font-normal text-muted-foreground">(opsional)</span>
                  </Label>
                  <Input
                    id="concept"
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="Contoh: banner 3x1 full color"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="deadline">
                    Deadline{" "}
                    <span className="font-normal text-muted-foreground">(DD/MM/YY)</span>
                  </Label>
                  <Input
                    id="deadline"
                    type="date"
                    min={isoToday()}
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Desain</Label>
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1">
                    {(
                      [
                        [true, "Sudah Ada Desain"],
                        [false, "Belum Ada Desain"],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setHasDesign(value)}
                        className={cn(
                          "rounded-lg px-2 py-2 text-sm font-medium transition-colors",
                          hasDesign === value
                            ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                            : "text-muted-foreground"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {!hasDesign && (
                    <div className="space-y-1.5">
                      <Label htmlFor="design-fee">
                        Biaya Jasa Desain{" "}
                        <span className="font-normal text-muted-foreground">(opsional)</span>
                      </Label>
                      <Input
                        id="design-fee"
                        type="number"
                        min={0}
                        value={designFee}
                        onChange={(e) => setDesignFee(e.target.value)}
                        placeholder="0"
                        className="h-9"
                      />
                    </div>
                  )}
                </div>

                <Separator />

                {items.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    Belum ada item. Pilih katalog.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {items.map((item, i) => (
                      <div key={i} className="flex items-start gap-2 rounded-lg bg-muted p-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.qty} × @ {formatRupiah(item.price)}
                          </p>
                          <p className="text-sm font-semibold text-primary">
                            {formatRupiah(item.qty * item.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button size="icon-sm" variant="outline" onClick={() => updateQty(i, -1)}>
                            <Minus className="size-3" />
                          </Button>
                          <span className="w-5 text-center text-xs font-medium">{item.qty}</span>
                          <Button size="icon-sm" variant="outline" onClick={() => updateQty(i, 1)}>
                            <Plus className="size-3" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => setItems((p) => p.filter((_, x) => x !== i))}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {designFeeValue > 0 && (
                      <div className="flex items-start gap-2 rounded-lg bg-muted p-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">Jasa Desain</p>
                          <p className="text-xs text-muted-foreground">Belum ada desain</p>
                        </div>
                        <p className="text-sm font-semibold text-primary">
                          {formatRupiah(designFeeValue)}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="rounded-xl border border-border p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-semibold">Ringkasan Pembayaran</p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Sub Total</span>
                      <span className="font-medium">{formatRupiah(itemsSubtotal)}</span>
                    </div>
                    {designFeeValue > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Jasa Desain</span>
                        <span className="font-medium">{formatRupiah(designFeeValue)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground">
                        Diskon{" "}
                        <span className="text-xs">(opsional)</span>
                      </span>
                      <Input
                        type="number"
                        min={0}
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                        className="h-8 w-24 px-2 text-right text-xs"
                      />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Total Pembayaran</span>
                      <span className="font-bold">{formatRupiah(total)}</span>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-border bg-muted p-1">
                    {(
                      [
                        ["lunas", "Lunas"],
                        ["dp", "DP"],
                        ["nanti", "Nanti"],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPayMode(mode)}
                        className={cn(
                          "rounded-lg px-2 py-2 text-sm font-medium transition-colors",
                          payMode === mode
                            ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                            : "text-muted-foreground"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {payMode === "dp" && (
                    <div className="mt-3 space-y-1.5">
                      <Label htmlFor="cash">
                        Total DP{" "}
                        <span className="font-normal text-muted-foreground">(opsional)</span>
                      </Label>
                      <Input
                        id="cash"
                        type="number"
                        min={0}
                        value={cash}
                        onChange={(e) => setCash(e.target.value)}
                        placeholder={String(total)}
                        className="h-9"
                      />
                    </div>
                  )}

                  <p className="mb-1.5 mt-3 text-xs text-muted-foreground">Metode Pembayaran</p>
                  <div className="grid grid-cols-2 gap-2">
                    {payMethods.map((m) => {
                      const Icon = m.icon
                      const active = method === m.id
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMethod(m.id)}
                          className={cn(
                            "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors",
                            active
                              ? "border-primary bg-accent text-accent-foreground"
                              : "border-border hover:bg-muted"
                          )}
                        >
                          <Icon className="size-4 shrink-0" />
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-medium">{m.id}</span>
                            <span className="block truncate text-[10px] text-muted-foreground">
                              {m.hint}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <Separator className="my-3" />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Sisa</span>
                    <span className="font-semibold text-destructive">{formatRupiah(sisa)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Status</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 font-semibold",
                        paid >= total
                          ? "bg-success-soft text-success"
                          : "bg-warning-soft text-warning"
                      )}
                    >
                      {paid >= total ? "Lunas" : "Belum Lunas"}
                    </span>
                  </div>
                  {personalTotal > 0 && (
                    <div className="mt-2 flex items-center justify-between rounded-md bg-muted px-2 py-1.5 text-xs text-muted-foreground">
                      <span>Potongan Pribadi → Dana Pribadi</span>
                      <span className="font-medium">{formatRupiah(personalTotal)}</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {invoiceOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setInvoiceOpen(false)}
        />
      )}

      {items.length > 0 && !invoiceOpen && (
        <div className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setInvoiceOpen(true)}
            className="flex h-12 w-full items-center justify-between rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-soft"
          >
            <span>{items.length} item</span>
            <span>Lihat Invoice · {formatRupiah(total)}</span>
          </button>
        </div>
      )}

      <CalculatorDialog
        open={calcOpen}
        onOpenChange={setCalcOpen}
        onAdd={(item) => addLine(item.name, item.price)}
      />

      <Dialog
        open={!!selectedItem}
        onOpenChange={(o) => {
          if (!o) setSelectedItem(null)
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{selectedItem?.name}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Harga dasar</span>
                <span className="font-medium">
                  {formatRupiah(selectedItem.price)} / {selectedItem.unit}
                </span>
              </div>

              {selectedItem.options.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Opsi tambahan</p>
                  {selectedItem.options.map((opt, i) => {
                    const active = chosen.includes(i)
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setChosen((prev) =>
                            active ? prev.filter((x) => x !== i) : [...prev, i]
                          )
                        }
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                          active
                            ? "border-primary bg-accent"
                            : "border-border hover:bg-muted"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "flex size-4 items-center justify-center rounded border",
                              active
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-input"
                            )}
                          >
                            {active && <Check className="size-3" />}
                          </span>
                          {opt.name}
                        </span>
                        <span className="text-xs font-medium">
                          {opt.price > 0 ? `+ ${formatRupiah(opt.price)}` : "Gratis"}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total</span>
                <span className="text-lg font-bold">
                  {formatRupiah(
                    selectedItem.price +
                      selectedItem.options
                        .filter((_, i) => chosen.includes(i))
                        .reduce((sum, o) => sum + o.price, 0)
                  )}
                </span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedItem(null)}>
              Batal
            </Button>
            <Button onClick={confirmOptions}>Tambahkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invoice Pesanan</DialogTitle>
          </DialogHeader>
          <Receipt
            orderId={savedId}
            customer={invoiceCustomer}
            orderName={guestName.trim() || undefined}
            note={concept.trim() || undefined}
            items={invoiceItems}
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
    </PageLayout>
  )
}
