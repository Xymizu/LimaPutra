import { useState } from "react"
import { Bell, Calculator, Plus, ReceiptText } from "lucide-react"

import { CalculatorDialog } from "@/components/catalog/CalculatorDialog"
import { InvoiceSheet, type InvoiceItem } from "@/components/catalog/InvoiceSheet"
import { NotificationSheet } from "@/components/catalog/NotificationSheet"
import { PageHeader } from "@/components/layout/PageHeader"
import { FilterChips } from "@/components/shared/FilterChips"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { Button } from "@/components/ui/button"
import { catalog } from "@/lib/data"
import { formatRupiah } from "@/lib/format"

const filterOptions = ["Semua", "Cetak", "Apparel", "Finishing"] as const
type Filter = (typeof filterOptions)[number]

export function KatalogPage() {
  const [filter, setFilter] = useState<Filter>("Semua")
  const [items, setItems] = useState<InvoiceItem[]>([])
  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [calcOpen, setCalcOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const filtered = catalog.filter(
    (c) => filter === "Semua" || c.category === filter
  )

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader title="Katalog & Harga" subtitle="Daftar layanan" />

      <PageToolbar title="Katalog & Harga" subtitle="Daftar layanan & harga">
        <Button variant="outline" size="icon" className="size-10 rounded-full" onClick={() => setNotifOpen(true)}>
          <Bell className="size-4" />
        </Button>
        <Button variant="outline" className="h-10 gap-2" onClick={() => setCalcOpen(true)}>
          <Calculator className="size-4" />
          Kalkulator
        </Button>
        <Button className="h-10 gap-2" onClick={() => setInvoiceOpen(true)}>
          <ReceiptText className="size-4" />
          Invoice ({items.length})
        </Button>
      </PageToolbar>

      <div className="flex gap-2 lg:hidden">
        <Button variant="outline" className="h-10 gap-2" onClick={() => setCalcOpen(true)}>
          <Calculator className="size-4" />
          Kalkulator
        </Button>
        <Button className="h-10 flex-1 gap-2" onClick={() => setInvoiceOpen(true)}>
          <ReceiptText className="size-4" />
          Invoice ({items.length})
        </Button>
      </div>

      <FilterChips options={filterOptions} value={filter} onChange={setFilter} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <span className="w-fit rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
              {item.category}
            </span>
            <p className="mt-3 font-semibold">{item.name}</p>
            <p className="text-xs text-muted-foreground">per {item.unit}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-lg font-bold">{formatRupiah(item.price)}</span>
              <Button
                size="sm"
                className="gap-1"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { name: item.name, qty: 1, price: item.price },
                  ])
                }
              >
                <Plus className="size-3.5" />
                Tambah
              </Button>
            </div>
          </div>
        ))}
      </div>

      <CalculatorDialog
        open={calcOpen}
        onOpenChange={setCalcOpen}
        onAdd={(item) => setItems((prev) => [...prev, item])}
      />
      <NotificationSheet open={notifOpen} onOpenChange={setNotifOpen} />
      <InvoiceSheet
        open={invoiceOpen}
        onOpenChange={setInvoiceOpen}
        items={items}
        onClear={() => setItems([])}
      />
    </div>
  )
}
