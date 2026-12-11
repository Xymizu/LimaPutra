import { useState } from "react"
import { PackagePlus } from "lucide-react"

import { PageHeader } from "@/components/layout/PageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { FilterChips } from "@/components/shared/FilterChips"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { SearchInput } from "@/components/shared/SearchInput"
import { StockDetail } from "@/components/stock/StockDetail"
import { StockListItem, isLow } from "@/components/stock/StockListItem"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { stock as seed, type StockItem } from "@/lib/data"
import { formatRupiah } from "@/lib/format"

const filterOptions = ["Semua", "Kertas", "Tinta", "Finishing"] as const
type Filter = (typeof filterOptions)[number]

export function StokPage() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("Semua")
  const [selected, setSelected] = useState<StockItem>(seed[0])
  const [open, setOpen] = useState(false)

  const nilaiStok = seed.reduce((sum, s) => sum + s.qty * s.price, 0)
  const lowCount = seed.filter(isLow).length

  const filtered = seed.filter((s) => {
    const matchQuery = s.name.toLowerCase().includes(query.toLowerCase())
    const matchFilter = filter === "Semua" || s.category === filter
    return matchQuery && matchFilter
  })

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader title="Stok" subtitle="Pantau persediaan bahan" />

      <PageToolbar title="Stok" subtitle="Pantau persediaan bahan">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari bahan..."
          className="w-56"
        />
        <Button className="h-10 gap-2">
          <PackagePlus className="size-4" />
          Tambah Stok
        </Button>
      </PageToolbar>

      <div className="grid grid-cols-3 gap-3 lg:hidden">
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Item</p>
          <p className="text-lg font-semibold">{seed.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Menipis</p>
          <p className="text-lg font-semibold text-warning">{lowCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Nilai</p>
          <p className="text-lg font-semibold">{formatRupiah(nilaiStok)}</p>
        </div>
      </div>

      <div className="hidden grid-cols-4 gap-5 lg:grid">
        <StatCard label="Total Item" value={String(seed.length)} delta="6 kategori" trend="up" />
        <StatCard label="Stok Menipis" value={String(lowCount)} delta="perlu restock" trend="down" />
        <StatCard label="Nilai Stok" value={formatRupiah(nilaiStok)} delta="+3%" trend="up" />
        <StatCard label="Kategori" value="3" delta="stabil" trend="up" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari bahan..."
          className="lg:hidden"
        />
        <FilterChips options={filterOptions} value={filter} onChange={setFilter} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-2 lg:col-span-2">
          {filtered.length === 0 ? (
            <EmptyState message="Bahan tidak ditemukan." />
          ) : (
            filtered.map((item) => (
              <StockListItem
                key={item.id}
                item={item}
                active={item.id === selected.id}
                onClick={() => {
                  setSelected(item)
                  setOpen(true)
                }}
              />
            ))
          )}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-8">
            <StockDetail item={selected} />
          </div>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Detail Stok</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-4">
            <StockDetail item={selected} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
