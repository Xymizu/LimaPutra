import { useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"

import { OrderDetail } from "@/components/orders/OrderDetail"
import { OrderListItem } from "@/components/orders/OrderListItem"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { EmptyState } from "@/components/shared/EmptyState"
import { FilterChips } from "@/components/shared/FilterChips"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { SearchInput } from "@/components/shared/SearchInput"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { OrderStatus, RecentOrder } from "@/lib/data"
import { getOrders, saveOrders, todayLabel } from "@/lib/orders"

const statusOptions = ["Semua", "Proses", "Selesai", "Menunggu", "Menunggu Diambil", "Batal"] as const
type StatusFilter = (typeof statusOptions)[number]

export function PesananPage() {
  const [list, setList] = useState<RecentOrder[]>(getOrders)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<StatusFilter>("Semua")
  const [selected, setSelected] = useState<RecentOrder | null>(list[0] ?? null)
  const [open, setOpen] = useState(false)

  const filtered = list.filter((o) => {
    const matchQuery =
      o.customer.toLowerCase().includes(query.toLowerCase()) ||
      o.id.includes(query) ||
      o.service.toLowerCase().includes(query.toLowerCase())
    const matchStatus = status === "Semua" || o.status === status
    return matchQuery && matchStatus
  })

  const isHistory = (o: RecentOrder) => o.status === "Selesai" || o.status === "Batal"
  const activeOrders = filtered.filter((o) => !isHistory(o))
  const historyOrders = filtered.filter(isHistory)

  function renderOrder(order: RecentOrder) {
    return (
      <OrderListItem
        key={order.id}
        order={order}
        active={order.id === selected?.id}
        onClick={() => {
          setSelected(order)
          if (!window.matchMedia("(min-width: 1024px)").matches) setOpen(true)
        }}
      />
    )
  }

  function changeStatus(next: OrderStatus) {
    if (!selected) return
    const updated = list.map((o) => (o.id === selected.id ? { ...o, status: next } : o))
    setList(updated)
    saveOrders(updated)
    setSelected((s) => (s ? { ...s, status: next } : s))
  }

  function changePaid(paid: number) {
    if (!selected) return
    const patch = { paid, paidAt: paid > 0 ? todayLabel() : undefined }
    const updated = list.map((o) => (o.id === selected.id ? { ...o, ...patch } : o))
    setList(updated)
    saveOrders(updated)
    setSelected((s) => (s ? { ...s, ...patch } : s))
  }

  return (
    <PageLayout
      header={
        <>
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

          <PageTopBar className="lg:mt-4">
            <PageHeader title="Pesanan" subtitle="Kelola semua pesanan" />

            <div className="flex flex-col gap-3">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Cari pesanan..."
                className="lg:hidden"
              />
              <FilterChips options={statusOptions} value={status} onChange={setStatus} />
            </div>
          </PageTopBar>
        </>
      }
      fill
    >

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-2 lg:min-h-0 lg:overflow-y-auto">
          {filtered.length === 0 ? (
            <EmptyState message="Pesanan tidak ditemukan." />
          ) : (
            <>
              {activeOrders.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h2 className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Sedang Diproses ({activeOrders.length})
                  </h2>
                  {activeOrders.map(renderOrder)}
                </section>
              )}
              {historyOrders.length > 0 && (
                <section className="flex flex-col gap-2">
                  <h2 className="px-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Riwayat Selesai ({historyOrders.length})
                  </h2>
                  {historyOrders.map(renderOrder)}
                </section>
              )}
            </>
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
          <div className="px-6 pb-12">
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
