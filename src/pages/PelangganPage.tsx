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
import { getCustomers, saveCustomers, type Customer } from "@/lib/customers"
import { formatRupiah } from "@/lib/format"

const filterOptions = ["Semua", "Member", "Reseller", "Reguler"] as const
type Filter = (typeof filterOptions)[number]

export function PelangganPage() {
  const [list, setList] = useState<Customer[]>(getCustomers)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("Semua")
  const [selected, setSelected] = useState<Customer>(() => getCustomers()[0])
  const [open, setOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)

  const totalSpent = list.reduce((sum, c) => sum + c.totalSpent, 0)

  function persist(next: Customer[]) {
    setList(next)
    saveCustomers(next)
  }

  const filtered = list.filter((c) => {
    const matchQuery =
      c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query)
    const matchFilter =
      filter === "Semua"
        ? true
        : filter === "Member"
          ? c.member
          : filter === "Reseller"
            ? c.role === "reseller"
            : !c.member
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
        <div className="min-w-0 rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="truncate text-base font-semibold">{list.length}</p>
        </div>
        <div className="min-w-0 rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Member</p>
          <p className="truncate text-base font-semibold">
            {list.filter((c) => c.member).length}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-border bg-card p-3">
          <p className="text-xs text-muted-foreground">Belanja</p>
          <p className="truncate text-base font-semibold">{formatRupiah(totalSpent)}</p>
        </div>
      </div>

      <div className="hidden grid-cols-2 gap-4 lg:grid xl:grid-cols-4">
        <StatCard label="Total Pelanggan" value={String(list.length)} note="+2 bulan ini" />
        <StatCard
          label="Member Aktif"
          value={String(list.filter((c) => c.member).length)}
          note="+1 bulan ini"
        />
        <StatCard label="Pelanggan Baru" value="12" note="+4 bulan ini" />
        <StatCard label="Total Belanja" value={formatRupiah(totalSpent)} note="+8% bulan ini" />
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
        <div className="flex min-w-0 flex-col gap-2 lg:col-span-2">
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
        <div className="hidden min-w-0 lg:block">
          <div className="sticky top-8">
            <CustomerDetail customer={selected} />
          </div>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full">
          <SheetHeader>
            <SheetTitle>Detail Pelanggan</SheetTitle>
          </SheetHeader>
          <div className="px-6 pb-6">
            <CustomerDetail customer={selected} />
          </div>
        </SheetContent>
      </Sheet>

      <AddCustomerDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreate={(customer) => {
          persist([customer, ...list])
        }}
      />
    </div>
  )
}
