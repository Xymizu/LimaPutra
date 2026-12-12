import { useState } from "react"
import { ArrowDownLeft, ArrowUpRight, Calendar, PackagePlus } from "lucide-react"

import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { StatCard } from "@/components/dashboard/StatCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { FilterChips } from "@/components/shared/FilterChips"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { SearchInput } from "@/components/shared/SearchInput"
import { StockDetail } from "@/components/stock/StockDetail"
import { StockListItem, isLow } from "@/components/stock/StockListItem"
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
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { StockItem } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { getMovements, getStock, saveMovements, saveStock, type StockMovement } from "@/lib/stock"
import { cn } from "@/lib/utils"

const filterOptions = ["Semua", "Kertas", "Tinta", "Finishing"] as const
type Filter = (typeof filterOptions)[number]
const categories = ["Kertas", "Tinta", "Finishing"]
const units = ["pcs", "rim", "roll", "liter", "meter"]

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

function dateISO(date: string) {
  const match = date.match(/(\d+)\s+(\w+)\s+(\d{4})/)
  if (!match) return ""
  const month = months.findIndex((m) => m.toLowerCase() === match[2].slice(0, 3))
  if (month < 0) return ""
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`
}

type FormState = {
  name: string
  category: string
  unit: string
  qty: string
  minQty: string
  price: string
}

const emptyForm: FormState = {
  name: "",
  category: "Kertas",
  unit: "pcs",
  qty: "",
  minQty: "",
  price: "",
}

export function StokPage() {
  const [items, setItems] = useState<StockItem[]>(getStock)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("Semua")
  const [selected, setSelected] = useState<StockItem | null>(items[0] ?? null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [moveType, setMoveType] = useState<"in" | "out" | null>(null)
  const [moveQty, setMoveQty] = useState("")
  const [movements, setMovements] = useState<StockMovement[]>(getMovements)
  const [historyDate, setHistoryDate] = useState("")

  const nilaiStok = items.reduce((sum, s) => sum + s.qty * s.price, 0)
  const lowCount = items.filter(isLow).length

  const filtered = items.filter((s) => {
    const matchQuery = s.name.toLowerCase().includes(query.toLowerCase())
    const matchFilter = filter === "Semua" || s.category === filter
    return matchQuery && matchFilter
  })

  function persist(next: StockItem[]) {
    setItems(next)
    saveStock(next)
    if (selected && !next.some((i) => i.id === selected.id)) {
      setSelected(next[0] ?? null)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  function openEdit(item: StockItem) {
    setEditing(item.id)
    setForm({
      name: item.name,
      category: item.category,
      unit: item.unit,
      qty: String(item.qty),
      minQty: String(item.minQty),
      price: String(item.price),
    })
    setDialogOpen(true)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const name = form.name.trim()
    if (!name) return
    const data = {
      name,
      category: form.category,
      unit: form.unit,
      qty: Math.max(Number(form.qty) || 0, 0),
      minQty: Math.max(Number(form.minQty) || 0, 0),
      price: Math.max(Number(form.price) || 0, 0),
    }
    if (editing) {
      persist(items.map((i) => (i.id === editing ? { ...i, ...data } : i)))
    } else {
      persist([...items, { id: `S${Date.now()}`, ...data }])
    }
    setDialogOpen(false)
  }

  function remove(item: StockItem) {
    if (!confirm(`Hapus bahan "${item.name}"?`)) return
    persist(items.filter((s) => s.id !== item.id))
  }

  function submitMove(e: React.FormEvent) {
    e.preventDefault()
    if (!selected || !moveType) return
    const qty = Math.max(Number(moveQty) || 0, 0)
    if (!qty) return
    const nextQty =
      moveType === "in" ? selected.qty + qty : Math.max(selected.qty - qty, 0)
    const next = items.map((i) => (i.id === selected.id ? { ...i, qty: nextQty } : i))
    persist(next)
    setSelected(next.find((i) => i.id === selected.id) ?? null)
    const movement: StockMovement = {
      id: `M${Date.now()}`,
      stockId: selected.id,
      name: selected.name,
      unit: selected.unit,
      type: moveType,
      qty,
      price: selected.price,
      date: new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    }
    const nextMovements = [movement, ...movements]
    setMovements(nextMovements)
    saveMovements(nextMovements)
    setMoveType(null)
  }

  const filteredMovements = movements.filter(
    (m) => !historyDate || dateISO(m.date) === historyDate
  )

  return (
    <PageLayout
      header={
        <>
          <PageToolbar title="Stok" subtitle="Pantau persediaan bahan">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Cari bahan..."
              className="w-56"
            />
            <Button className="h-10 gap-2" onClick={openCreate}>
              <PackagePlus className="size-4" />
              Tambah Stok
            </Button>
          </PageToolbar>

          <PageTopBar className="order-2 lg:order-3 lg:mt-4">
            <PageHeader title="Stok" subtitle="Pantau persediaan bahan" />
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Cari bahan..."
                className="lg:hidden"
              />
              <FilterChips options={filterOptions} value={filter} onChange={setFilter} />
            </div>
          </PageTopBar>

          <div className="order-3 mt-4 grid grid-cols-3 gap-3 lg:hidden">
            <div className="min-w-0 rounded-xl border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Item</p>
              <p className="truncate text-base font-semibold">{items.length}</p>
            </div>
            <div className="min-w-0 rounded-xl border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Menipis</p>
              <p className="truncate text-base font-semibold text-warning">{lowCount}</p>
            </div>
            <div className="min-w-0 rounded-xl border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Nilai</p>
              <p className="truncate text-base font-semibold">{formatRupiah(nilaiStok)}</p>
            </div>
          </div>

          <div className="order-2 mt-4 hidden grid-cols-2 gap-4 lg:grid xl:grid-cols-4">
            <StatCard label="Total Item" value={String(items.length)} note="6 kategori" />
            <StatCard label="Stok Menipis" value={String(lowCount)} note="perlu restock" />
            <StatCard label="Nilai Stok" value={formatRupiah(nilaiStok)} note="+3% bulan ini" />
            <StatCard label="Kategori" value="3" note="stabil" />
          </div>
        </>
      }
      fill
    >

      <div className="grid gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-3 lg:grid-rows-[minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-2 lg:col-span-2 lg:min-h-0 lg:overflow-y-auto">
          {filtered.length === 0 ? (
            <EmptyState message="Bahan tidak ditemukan." />
          ) : (
            filtered.map((item) => (
              <StockListItem
                key={item.id}
                item={item}
                active={item.id === selected?.id}
                onClick={() => {
                  setSelected(item)
                  if (!window.matchMedia("(min-width: 1024px)").matches) setSheetOpen(true)
                }}
              />
            ))
          )}

          <div className="mt-3 rounded-xl border border-border bg-card">
            <div className="flex flex-col gap-2 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold">Riwayat Stok</h2>
                <span className="text-xs text-muted-foreground">
                  {filteredMovements.length} pergerakan
                </span>
              </div>
              <Input
                type="date"
                value={historyDate}
                onChange={(e) => setHistoryDate(e.target.value)}
                className="h-9 w-full sm:w-40"
              />
            </div>
            {filteredMovements.length === 0 ? (
              <p className="p-5 text-center text-sm text-muted-foreground">
                {movements.length === 0
                  ? "Belum ada riwayat masuk / keluar."
                  : "Tidak ada riwayat pada tanggal itu."}
              </p>
            ) : (
              <div className="max-h-80 divide-y divide-border overflow-y-auto">
                {filteredMovements.map((m) => {
                  const isIn = m.type === "in"
                  const Icon = isIn ? ArrowDownLeft : ArrowUpRight
                  return (
                    <div key={m.id} className="flex items-center gap-3 px-4 py-3">
                      <div
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full",
                          isIn
                            ? "bg-success-soft text-success"
                            : "bg-destructive/10 text-destructive"
                        )}
                      >
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {isIn ? "Barang masuk" : "Barang keluar"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className={cn(
                            "text-sm font-semibold",
                            isIn ? "text-success" : "text-destructive"
                          )}
                        >
                          {isIn ? "+" : "-"}
                          {m.qty}
                          {m.unit ? ` ${m.unit}` : ""}
                        </p>
                        <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                          <Calendar className="size-3" />
                          {m.date || "-"}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
        <div className="hidden min-h-0 min-w-0 lg:block">
          {selected && (
            <StockDetail
              item={selected}
              onEdit={() => openEdit(selected)}
              onDelete={() => remove(selected)}
              onMoveIn={() => setMoveType("in")}
              onMoveOut={() => setMoveType("out")}
              className="lg:h-full lg:pb-6"
            />
          )}
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full">
          <SheetHeader>
            <SheetTitle>Detail Stok</SheetTitle>
          </SheetHeader>
          <div className="px-6 pb-12">
            <StockDetail
              item={selected ?? { id: "", name: "", category: "", unit: "", qty: 0, minQty: 0, price: 0 }}
              onEdit={() => {
                setSheetOpen(false)
                if (selected) openEdit(selected)
              }}
              onDelete={() => {
                if (selected) remove(selected)
              }}
              onMoveIn={() => {
                setSheetOpen(false)
                setMoveType("in")
              }}
              onMoveOut={() => {
                setSheetOpen(false)
                setMoveType("out")
              }}
            />
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Stok" : "Tambah Stok"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="stock-name">Nama Bahan</Label>
              <Input
                id="stock-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="cth. Kertas Art 260gsm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Kategori</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Satuan</Label>
                <Select
                  value={form.unit}
                  onValueChange={(v) => setForm((f) => ({ ...f, unit: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((u) => (
                      <SelectItem key={u} value={u}>
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="stock-qty">Jumlah</Label>
                <Input
                  id="stock-qty"
                  type="number"
                  min={0}
                  value={form.qty}
                  onChange={(e) => setForm((f) => ({ ...f, qty: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="stock-min">Stok Minimum</Label>
                <Input
                  id="stock-min"
                  type="number"
                  min={0}
                  value={form.minQty}
                  onChange={(e) => setForm((f) => ({ ...f, minQty: e.target.value }))}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="stock-price">Harga Satuan</Label>
              <Input
                id="stock-price"
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="0"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit">{editing ? "Simpan" : "Tambah"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!moveType} onOpenChange={(o) => !o && setMoveType(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {moveType === "in" ? "Stok Masuk" : "Stok Keluar"} — {selected?.name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={submitMove} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="move-qty">Jumlah ({selected?.unit})</Label>
              <Input
                id="move-qty"
                type="number"
                min={1}
                value={moveQty}
                onChange={(e) => setMoveQty(e.target.value)}
                placeholder="0"
                required
                autoFocus
              />
              {selected && moveType === "out" && (
                <p className="text-xs text-muted-foreground">
                  Stok saat ini: {selected.qty} {selected.unit}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setMoveType(null)}>
                Batal
              </Button>
              <Button type="submit">Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageLayout>
  )
}
