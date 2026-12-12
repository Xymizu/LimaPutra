import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"

import { OrderDetail } from "@/components/orders/OrderDetail"
import { OrderListItem } from "@/components/orders/OrderListItem"
import { PageHeader } from "@/components/layout/PageHeader"
import { EmptyState } from "@/components/shared/EmptyState"
import { FilterChips } from "@/components/shared/FilterChips"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { SearchInput } from "@/components/shared/SearchInput"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { OrderStatus, RecentOrder } from "@/lib/data"
import { getOrders, saveOrders } from "@/lib/orders"

const statusOptions = ["Semua", "Proses", "Selesai", "Menunggu", "Menunggu Diambil", "Batal"] as const
type StatusFilter = (typeof statusOptions)[number]

export function PesananPage() {
  const [list, setList] = useState<RecentOrder[]>(getOrders)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<StatusFilter>("Semua")
  const [selected, setSelected] = useState<RecentOrder>(list[0])
  const [open, setOpen] = useState(false)

  const filtered = list.filter((o) => {
    const matchQuery =
      o.customer.toLowerCase().includes(query.toLowerCase()) ||
      o.id.includes(query) ||
      o.service.toLowerCase().includes(query.toLowerCase())
    const matchStatus = status === "Semua" || o.status === status
    return matchQuery && matchStatus
  })

  function changeStatus(next: OrderStatus) {
    const updated = list.map((o) => (o.id === selected.id ? { ...o, status: next } : o))
    setList(updated)
    saveOrders(updated)
    setSelected((s) => ({ ...s, status: next }))
  }

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader title="Pesanan" subtitle="Kelola semua pesanan" />

      <PageToolbar title="Pesanan" subtitle="Kelola semua pesanan">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari pesanan..."
          className="w-56"
        />
        <Button asChild className="h-10 gap-2">
          <Link to="/input-pesanan">
            <Plus className="size-4" />
            Pesanan Baru
          </Link>
        </Button>
      </PageToolbar>

      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Cari pesanan..."
        className="lg:hidden"
      />

      <FilterChips options={statusOptions} value={status} onChange={setStatus} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-2 lg:col-span-2">
          {filtered.length === 0 ? (
            <EmptyState message="Pesanan tidak ditemukan." />
          ) : (
            filtered.map((order) => (
              <OrderListItem
                key={order.id}
                order={order}
                active={order.id === selected.id}
                onClick={() => {
                  setSelected(order)
                  setOpen(true)
                }}
              />
            ))
          )}
        </div>
        <div className="hidden min-w-0 lg:block">
          <div className="sticky top-8">
            <OrderDetail order={selected} onStatusChange={changeStatus} />
          </div>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full">
          <SheetHeader>
            <SheetTitle>Detail Pesanan</SheetTitle>
          </SheetHeader>
          <div className="px-6 pb-6">
            <OrderDetail order={selected} onStatusChange={changeStatus} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
