import { useState } from "react"
import { ImageIcon, Pencil, Plus, Trash2 } from "lucide-react"

import { StatCard } from "@/components/dashboard/StatCard"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { FilterChips } from "@/components/shared/FilterChips"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getCatalog, saveCatalog, type CatalogItem } from "@/lib/catalog"
import type { StockItem } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { readImage } from "@/lib/image"
import { getStock } from "@/lib/stock"
import { cn } from "@/lib/utils"

const filterOptions = ["Semua", "Cetak", "Apparel", "Finishing"] as const
type Filter = (typeof filterOptions)[number]
const categories = ["Cetak", "Apparel", "Finishing"]
const units = ["m²", "pcs", "rim", "roll", "liter"]

type FormStockLink = { stockId: string; perUnit: string }
type FormOption = { name: string; price: string; stockLinks: FormStockLink[] }

type FormState = {
  name: string
  category: string
  unit: string
  price: string
  options: FormOption[]
  cutType: "percent" | "nominal"
  cutValue: string
  image: string
  stockLinks: FormStockLink[]
}

const emptyForm: FormState = {
  name: "",
  category: "Cetak",
  unit: "m²",
  price: "",
  options: [],
  cutType: "percent",
  cutValue: "0",
  image: "",
  stockLinks: [],
}

export function KatalogPage() {
  const [filter, setFilter] = useState<Filter>("Semua")
  const [items, setItems] = useState<CatalogItem[]>(getCatalog)
  const [stockItems] = useState<StockItem[]>(getStock)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CatalogItem | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  const stockMap = new Map(stockItems.map((s) => [s.id, s]))

  const filtered = items.filter(
    (c) => filter === "Semua" || c.category === filter
  )
  const avg = items.length
    ? Math.round(items.reduce((sum, c) => sum + c.price, 0) / items.length)
    : 0

  function persist(next: CatalogItem[]) {
    setItems(next)
    saveCatalog(next)
  }

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setOpen(true)
  }

  function openEdit(item: CatalogItem) {
    setEditing(item)
    setForm({
      name: item.name,
      category: item.category,
      unit: item.unit,
      price: String(item.price),
      options: item.options.map((o) => ({
        name: o.name,
        price: String(o.price),
        stockLinks: o.stockLinks.map((l) => ({
          stockId: l.stockId,
          perUnit: String(l.perUnit ?? 1),
        })),
      })),
      cutType: item.cutType,
      cutValue: String(item.cutValue),
      image: item.image ?? "",
      stockLinks: item.stockLinks.map((l) => ({
        stockId: l.stockId,
        perUnit: String(l.perUnit ?? 1),
      })),
    })
    setOpen(true)
  }

  function updateMainLink(index: number, patch: Partial<FormStockLink>) {
    setForm((f) => ({
      ...f,
      stockLinks: f.stockLinks.map((l, x) => (x === index ? { ...l, ...patch } : l)),
    }))
  }

  function updateOptionLink(i: number, li: number, patch: Partial<FormStockLink>) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, x) =>
        x === i
          ? {
              ...o,
              stockLinks: o.stockLinks.map((l, y) => (y === li ? { ...l, ...patch } : l)),
            }
          : o
      ),
    }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const price = Math.max(Number(form.price) || 0, 0)
    if (!form.name.trim() || price <= 0) return
    const name = form.name.trim()
    const stockLinks = form.stockLinks
      .filter((l) => l.stockId)
      .map((l) => ({ stockId: l.stockId, perUnit: Math.max(Number(l.perUnit) || 0, 0) }))
    const options = form.options
      .filter((o) => o.name.trim())
      .map((o) => ({
        name: o.name.trim(),
        price: Math.max(Number(o.price) || 0, 0),
        stockLinks: o.stockLinks
          .filter((l) => l.stockId)
          .map((l) => ({ stockId: l.stockId, perUnit: Math.max(Number(l.perUnit) || 0, 0) })),
      }))
    const data = {
      name,
      category: form.category,
      unit: form.unit,
      price,
      options,
      cutType: form.cutType,
      cutValue: Math.max(Number(form.cutValue) || 0, 0),
      image: form.image,
      stockLinks,
    }
    if (editing) {
      persist(items.map((c) => (c.id === editing.id ? { ...c, ...data } : c)))
    } else {
      persist([...items, { id: `P${Date.now()}`, ...data }])
    }
    setOpen(false)
  }

  function remove(item: CatalogItem) {
    if (!confirm(`Hapus layanan "${item.name}"?`)) return
    persist(items.filter((c) => c.id !== item.id))
  }

  return (
    <PageLayout
      header={
        <>
          <PageToolbar title="Katalog & Harga" subtitle="Kelola layanan & harga">
            <Button className="h-10 gap-2" onClick={openCreate}>
              <Plus className="size-4" />
              Tambah Layanan
            </Button>
          </PageToolbar>

          <PageTopBar className="lg:mt-4">
            <PageHeader title="Katalog & Harga" subtitle="Kelola layanan" />
            <div className="flex flex-col gap-3">
              <Button
                className="h-10 w-full gap-2 sm:w-auto sm:self-start lg:hidden"
                onClick={openCreate}
              >
                <Plus className="size-4" />
                Tambah Layanan
              </Button>
              <FilterChips options={filterOptions} value={filter} onChange={setFilter} />
            </div>
          </PageTopBar>

          <div className="mt-4 hidden grid-cols-3 gap-4 lg:grid">
            <StatCard label="Total Layanan" value={String(items.length)} note="layanan aktif" />
            <StatCard label="Kategori" value="3" note="Cetak, Apparel, Finishing" />
            <StatCard label="Rata-rata Harga" value={formatRupiah(avg)} note="per satuan" />
          </div>
        </>
      }
    >

      <div className="hidden overflow-hidden rounded-xl border border-border bg-card lg:block">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="font-semibold">Daftar Layanan</h3>
          <span className="text-xs text-muted-foreground">{filtered.length} item</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Layanan</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Satuan</TableHead>
              <TableHead className="text-right">Harga</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((item) => {
              const linked = item.stockLinks
                .map((l) => stockMap.get(l.stockId))
                .filter((s): s is StockItem => Boolean(s))
              return (
              <TableRow key={item.id}>
                <TableCell className="max-w-[240px] font-medium">
                  <div className="flex min-w-0 items-center gap-2">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        className="size-8 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded bg-muted">
                        <ImageIcon className="size-4 text-muted-foreground" />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate">{item.name}</span>
                      {linked.length > 0 && (
                        <span className="block truncate text-xs font-normal text-muted-foreground">
                          {linked
                            .map((s) => `${s.name} · sisa ${s.qty} ${s.unit}`)
                            .join(", ")}
                        </span>
                      )}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                    {item.category}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground">per {item.unit}</TableCell>
                <TableCell className="text-right font-semibold">{formatRupiah(item.price)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button size="icon-sm" variant="outline" onClick={() => openEdit(item)}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="outline"
                      className="text-destructive"
                      onClick={() => remove(item)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {filtered.map((item) => {
          const linked = item.stockLinks
            .map((l) => stockMap.get(l.stockId))
            .filter((s): s is StockItem => Boolean(s))
          return (
          <div
            key={item.id}
            className="flex flex-col rounded-xl border border-border bg-card p-4"
          >
            {item.image && (
              <img
                src={item.image}
                alt=""
                className="mb-3 h-24 w-full rounded-lg object-cover"
              />
            )}
            <span className="w-fit rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
              {item.category}
            </span>
            <p className="mt-3 font-semibold">{item.name}</p>
            <p className="text-xs text-muted-foreground">per {item.unit}</p>
            {linked.length > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Bahan:{" "}
                {linked.map((s) => `${s.name} · sisa ${s.qty} ${s.unit}`).join(", ")}
              </p>
            )}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-lg font-bold">{formatRupiah(item.price)}</span>
              <div className="flex gap-1">
                <Button size="icon-sm" variant="outline" onClick={() => openEdit(item)}>
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="outline"
                  className="text-destructive"
                  onClick={() => remove(item)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
          )
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Layanan" : "Tambah Layanan"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Gambar Layanan</Label>
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                  {form.image ? (
                    <img src={form.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="size-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex flex-col items-start gap-1 text-xs">
                  <label className="cursor-pointer text-primary hover:underline">
                    {form.image ? "Ganti gambar" : "Insert gambar"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        void readImage(file).then((url) => {
                          if (url) setForm((f) => ({ ...f, image: url }))
                        })
                      }}
                    />
                  </label>
                  {form.image && (
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, image: "" }))}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      Hapus gambar
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Nama Layanan</Label>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Contoh: Spanduk Flexi 280gr"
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
            <div className="space-y-1.5">
              <Label htmlFor="cat-price">Harga Dasar</Label>
              <Input
                id="cat-price"
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="25000"
                required
              />
            </div>

            <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
              <div className="flex items-center justify-between">
                <Label>Bahan dari Stok (opsional)</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      stockLinks: [...f.stockLinks, { stockId: "", perUnit: "1" }],
                    }))
                  }
                >
                  <Plus className="size-3.5" />
                  Bahan
                </Button>
              </div>
              {form.stockLinks.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Hubungkan ke bahan di halaman Stok, mis. kertas untuk layanan cetak.
                </p>
              ) : (
                <>
                  <div className="space-y-2">
                    {form.stockLinks.map((link, i) => (
                      <div
                        key={i}
                        className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-2"
                      >
                        <div className="flex items-center gap-2">
                          <Select
                            value={link.stockId || "none"}
                            onValueChange={(v) =>
                              updateMainLink(i, { stockId: v === "none" ? "" : v })
                            }
                          >
                            <SelectTrigger className="h-9 flex-1">
                              <SelectValue placeholder="Pilih bahan" />
                            </SelectTrigger>
                            <SelectContent position="popper" className="max-sm:min-w-[calc(100vw-2rem)]">
                              <SelectItem value="none">Tidak memakai stok</SelectItem>
                              {stockItems.map((s) => (
                                <SelectItem key={s.id} value={s.id}>
                                  {s.name} · sisa {s.qty} {s.unit}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            className="shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                stockLinks: f.stockLinks.filter((_, x) => x !== i),
                              }))
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                        {link.stockId && (
                          <div className="flex flex-wrap items-center gap-2">
                            <Label htmlFor={`cat-stock-per-${i}`} className="text-xs">
                              Pemakaian per {form.unit}
                            </Label>
                            <Input
                              id={`cat-stock-per-${i}`}
                              type="number"
                              min={0}
                              step="0.01"
                              value={link.perUnit}
                              onChange={(e) => updateMainLink(i, { perUnit: e.target.value })}
                              className="h-9 w-24"
                            />
                            <span className="text-xs text-muted-foreground">
                              {stockMap.get(link.stockId)?.unit ?? ""}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Stok berkurang otomatis saat pesanan dibuat.
                  </p>
                </>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Potongan Pribadi</Label>
              <div className="flex gap-2">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                  {(["percent", "nominal"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, cutType: t }))}
                      className={cn(
                        "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                        form.cutType === t
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground"
                      )}
                    >
                      {t === "percent" ? "%" : "Nominal"}
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  min={0}
                  value={form.cutValue}
                  onChange={(e) => setForm((f) => ({ ...f, cutValue: e.target.value }))}
                  placeholder={form.cutType === "percent" ? "5" : "5000"}
                  className="h-9 flex-1"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Otomatis masuk ke Dana Pribadi saat checkout.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Opsi Tambahan</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      options: [...f.options, { name: "", price: "0", stockLinks: [] }],
                    }))
                  }
                >
                  <Plus className="size-3.5" />
                  Opsi
                </Button>
              </div>
              {form.options.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Belum ada opsi. Contoh: "Full Color" +5000.
                </p>
              ) : (
                <div className="space-y-2">
                  {form.options.map((opt, i) => (
                    <div
                      key={i}
                      className="space-y-2 rounded-lg border border-border bg-muted/30 p-2"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          value={opt.name}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              options: f.options.map((o, x) =>
                                x === i ? { ...o, name: e.target.value } : o
                              ),
                            }))
                          }
                          placeholder="Nama opsi"
                          className="h-9 flex-1"
                        />
                        <div className="relative w-28 shrink-0">
                          <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-xs text-muted-foreground">
                            Rp
                          </span>
                          <Input
                            type="number"
                            min={0}
                            value={opt.price}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                options: f.options.map((o, x) =>
                                  x === i ? { ...o, price: e.target.value } : o
                                ),
                              }))
                            }
                            placeholder="0"
                            className="h-9 pl-8 text-right"
                          />
                        </div>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              options: f.options.filter((_, x) => x !== i),
                            }))
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Bahan dari Stok</Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 gap-1"
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                options: f.options.map((o, x) =>
                                  x === i
                                    ? {
                                        ...o,
                                        stockLinks: [
                                          ...o.stockLinks,
                                          { stockId: "", perUnit: "1" },
                                        ],
                                      }
                                    : o
                                ),
                              }))
                            }
                          >
                            <Plus className="size-3" />
                            Bahan
                          </Button>
                        </div>
                        {opt.stockLinks.map((link, li) => (
                          <div key={li} className="flex flex-wrap items-center gap-2">
                            <Select
                              value={link.stockId || "none"}
                              onValueChange={(v) =>
                                updateOptionLink(i, li, {
                                  stockId: v === "none" ? "" : v,
                                })
                              }
                            >
                              <SelectTrigger className="h-8 min-w-32 flex-1">
                                <SelectValue placeholder="Bahan dari stok" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">Tanpa bahan stok</SelectItem>
                                {stockItems.map((s) => (
                                  <SelectItem key={s.id} value={s.id}>
                                    {s.name} · sisa {s.qty} {s.unit}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {link.stockId && (
                              <>
                                <Input
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  value={link.perUnit}
                                  onChange={(e) =>
                                    updateOptionLink(i, li, { perUnit: e.target.value })
                                  }
                                  className="h-8 w-20 shrink-0"
                                />
                                <span className="w-14 shrink-0 text-xs text-muted-foreground">
                                  {stockMap.get(link.stockId)?.unit ?? ""}/unit
                                </span>
                              </>
                            )}
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="ghost"
                              className="shrink-0 text-muted-foreground hover:text-destructive"
                              onClick={() =>
                                setForm((f) => ({
                                  ...f,
                                  options: f.options.map((o, x) =>
                                    x === i
                                      ? {
                                          ...o,
                                          stockLinks: o.stockLinks.filter((_, y) => y !== li),
                                        }
                                      : o
                                  ),
                                }))
                              }
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" size="lg">
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageLayout>
  )
}
