import { useState } from "react"
import { UserPlus } from "lucide-react"

import { AddCustomerDialog } from "@/components/customers/AddCustomerDialog"
import { CustomerDetail } from "@/components/customers/CustomerDetail"
import { CustomerListItem } from "@/components/customers/CustomerListItem"
import { PageHeader } from "@/components/layout/PageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { FilterChips } from "@/components/shared/FilterChips"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { SearchInput } from "@/components/shared/SearchInput"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { customers as seed, type Customer } from "@/lib/data"
import { formatRupiah } from "@/lib/format"

const filterOptions = ["Semua", "Member", "Reguler"] as const
type Filter = (typeof filterOptions)[number]

export function PelangganPage() {
  const [list, setList] = useState<Customer[]>(seed)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("Semua")
  const [selected, setSelected] = useState<Customer>(seed[0])
  const [open, setOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)

  const totalSpent = list.reduce((sum, c) => sum + c.totalSpent, 0)

  const filtered = list.filter((c) => {
    const matchQuery =
      c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query)
    const matchFilter =
      filter === "Semua" || (filter === "Member" ? c.member : !c.member)
    return matchQuery && matchFilter
  })

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader title="Pelanggan" subtitle="Kelola data pelanggan" />

      <PageToolbar title="Pelanggan" subtitle="Kelola data pelanggan">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari pelanggan..."
          className="w-56"
        />
        <Button className="h-10 gap-2" onClick={() => setAddOpen(true)}>
          <UserPlus className="size-4" />
          Tambah
        </Button>
      </PageToolbar>

      <div className="grid grid-cols-3 gap-3 lg:hidden">
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-lg font-semibold">{list.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Member</p>
          <p className="text-lg font-semibold">
            {list.filter((c) => c.member).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Belanja</p>
          <p className="text-lg font-semibold">{formatRupiah(totalSpent)}</p>
        </div>
      </div>

      <div className="hidden grid-cols-4 gap-5 lg:grid">
        <StatCard label="Total Pelanggan" value={String(list.length)} delta="+2 bulan ini" trend="up" />
        <StatCard
          label="Member Aktif"
          value={String(list.filter((c) => c.member).length)}
          delta="+1"
          trend="up"
        />
        <StatCard label="Pelanggan Baru" value="12" delta="+4" trend="up" />
        <StatCard label="Total Belanja" value={formatRupiah(totalSpent)} delta="+8%" trend="up" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari pelanggan..."
          className="lg:hidden"
        />
        <FilterChips options={filterOptions} value={filter} onChange={setFilter} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-2 lg:col-span-2">
          {filtered.length === 0 ? (
            <EmptyState message="Pelanggan tidak ditemukan." />
          ) : (
            filtered.map((customer) => (
              <CustomerListItem
                key={customer.id}
                customer={customer}
                active={customer.id === selected.id}
                onClick={() => {
                  setSelected(customer)
                  setOpen(true)
                }}
              />
            ))
          )}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-8">
            <CustomerDetail customer={selected} />
          </div>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Detail Pelanggan</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-4">
            <CustomerDetail customer={selected} />
          </div>
        </SheetContent>
      </Sheet>

      <AddCustomerDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreate={(customer) => {
          setList((prev) => [customer, ...prev])
        }}
      />
    </div>
  )
}
