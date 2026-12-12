import { useMemo, useState } from "react"

import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { OrderDetail } from "@/components/orders/OrderDetail"
import { OrderListItem } from "@/components/orders/OrderListItem"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { SearchInput } from "@/components/shared/SearchInput"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { OrderStatus, RecentOrder } from "@/lib/data"
import { getOrders, saveOrders } from "@/lib/orders"

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
const TODAY = "2026-12-11"

function deadlineISO(deadline: string) {
  const text = deadline.trim().toLowerCase()
  if (text === "hari ini") return TODAY
  const match = text.match(/(\d+)\s+(\w+)/)
  if (!match) return ""
  const day = Number(match[1])
  const month = months.findIndex((m) => m.toLowerCase() === match[2].slice(0, 3))
  if (month < 0) return ""
  return `2026-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function deadlineTs(deadline: string) {
  const iso = deadlineISO(deadline)
  return iso ? new Date(iso).getTime() : Number.MAX_SAFE_INTEGER
}

const sortOptions = [
  ["first", "Pertama order"],
  ["last", "Terakhir order"],
  ["deadline-asc", "Deadline terdekat"],
  ["deadline-desc", "Deadline terlama"],
] as const
type SortKey = (typeof sortOptions)[number][0]

function SortSelect({ sort, onChange }: { sort: SortKey; onChange: (v: SortKey) => void }) {
  return (
    <Select value={sort} onValueChange={(v) => onChange(v as SortKey)}>
      <SelectTrigger className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function AntreanPage() {
  const [list, setList] = useState<RecentOrder[]>(getOrders)
  const [sort, setSort] = useState<SortKey>("first")
  const [query, setQuery] = useState("")
  const [date, setDate] = useState("")
  const [selected, setSelected] = useState<RecentOrder | null>(null)
  const [open, setOpen] = useState(false)

  function changeStatus(status: OrderStatus) {
    if (!selected) return
    const next = list.map((o) => (o.id === selected.id ? { ...o, status } : o))
    setList(next)
    saveOrders(next)
    setSelected((s) => (s ? { ...s, status } : s))
  }

  function changePaid(paid: number) {
    if (!selected) return
    const next = list.map((o) => (o.id === selected.id ? { ...o, paid } : o))
    setList(next)
    saveOrders(next)
    setSelected((s) => (s ? { ...s, paid } : s))
  }

  const queue = useMemo(() => {
    const q = query.toLowerCase()
    return list
      .filter((o) => {
        if (o.status === "Selesai" || o.status === "Batal") return false
        const matchQuery =
          !q ||
          o.customer.toLowerCase().includes(q) ||
          o.id.includes(q) ||
          o.service.toLowerCase().includes(q)
        const matchDate = !date || deadlineISO(o.deadline) === date
        return matchQuery && matchDate
      })
      .sort((a, b) => {
        if (sort === "first") return Number(a.id) - Number(b.id)
        if (sort === "last") return Number(b.id) - Number(a.id)
        if (sort === "deadline-asc") return deadlineTs(a.deadline) - deadlineTs(b.deadline)
        return deadlineTs(b.deadline) - deadlineTs(a.deadline)
      })
  }, [sort, query, date, list])

  const controls = (
    <>
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Cari pelanggan..."
        className="w-full lg:w-56"
      />
      <Input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="h-10 w-full lg:w-40"
      />
      <SortSelect sort={sort} onChange={setSort} />
    </>
  )

  return (
    <PageLayout
      header={
        <>
          <PageToolbar title="Antrean" subtitle="Daftar orderan berdasarkan urutan & deadline">
            {controls}
          </PageToolbar>

          <PageTopBar className="lg:hidden">
            <PageHeader title="Antrean" subtitle="Daftar orderan berdasarkan urutan & deadline" />
            <div className="flex flex-col gap-3">{controls}</div>
          </PageTopBar>
        </>
      }
      fill
    >

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-3 lg:grid-rows-[minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-2 lg:col-span-2 lg:min-h-0 lg:overflow-y-auto">
          {queue.length === 0 ? (
            <EmptyState message="Orderan tidak ditemukan." />
          ) : (
            queue.map((order, index) => (
              <div key={order.id} className="flex items-center gap-3">
                <span className="w-6 shrink-0 text-center text-sm font-semibold text-muted-foreground">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <OrderListItem
                    order={order}
                    active={order.id === selected?.id}
                    onClick={() => {
                      setSelected(order)
                      if (!window.matchMedia("(min-width: 1024px)").matches) setOpen(true)
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
        <div className="hidden min-h-0 min-w-0 lg:block">
          {selected ? (
            <OrderDetail
              order={selected}
              onStatusChange={changeStatus}
              onPaidChange={changePaid}
              className="lg:h-full lg:pb-6"
            />
          ) : (
            <EmptyState message="Pilih pesanan untuk melihat detail." />
          )}
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full">
          <SheetHeader>
            <SheetTitle>Detail Pesanan</SheetTitle>
          </SheetHeader>
          <div className="px-6 pb-6">
            {selected && (
              <OrderDetail
                order={selected}
                onStatusChange={changeStatus}
                onPaidChange={changePaid}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </PageLayout>
  )
}
