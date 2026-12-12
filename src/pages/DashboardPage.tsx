import { Bell, Filter, Search } from "lucide-react"

import { BalanceCard } from "@/components/dashboard/BalanceCard"
import { CashflowChart } from "@/components/dashboard/CashflowChart"
import { OrderRow } from "@/components/dashboard/OrderRow"
import { SectionHeader } from "@/components/dashboard/SectionHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { WeekSummary } from "@/components/dashboard/WeekSummary"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getOrders } from "@/lib/orders"
import { getSummary } from "@/lib/finance"
import { formatRupiah } from "@/lib/format"
import { getSettings } from "@/lib/settings"

export function DashboardPage() {
  const firstName = getSettings().adminName.trim().split(/\s+/)[0] || "Admin"
  const orders = getOrders()
  const recentOrders = orders.slice(0, 3)
  const summary = getSummary()
  const active = orders.filter(
    (o) => o.status !== "Selesai" && o.status !== "Batal"
  ).length
  const kpi = [
    { label: "Pemasukan", value: formatRupiah(summary.masuk), note: "dari pembayaran order" },
    { label: "Pengeluaran", value: formatRupiah(summary.keluar), note: "beli stok" },
    { label: "Laba Bersih", value: formatRupiah(summary.laba), note: "pemasukan − pengeluaran" },
    { label: "Pesanan Aktif", value: String(active), note: "belum selesai" },
  ]
  return (
    <PageLayout
      header={
        <>
          <PageTopBar className="lg:hidden">
            <PageHeader title={`Halo, ${firstName}`} subtitle="Ringkasan bisnis hari ini" />
          </PageTopBar>

          <div className="hidden items-center justify-between lg:flex">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan bisnis hari ini
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-10 gap-2">
            <Filter className="size-4" />
            Filter
          </Button>
          <div className="relative w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari pesanan, pelanggan..."
              className="h-10 pl-9"
            />
          </div>
          <Button variant="outline" size="icon" className="size-10 rounded-full">
            <Bell className="size-4" />
          </Button>
          <div className="flex size-10 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            BS
          </div>
        </div>
          </div>

          <div className="mt-5 lg:mt-6">
            <BalanceCard />
          </div>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        {kpi.map((item, i) => (
          <div key={item.label} className={i >= 2 ? "hidden lg:block" : undefined}>
            <StatCard {...item} />
          </div>
        ))}
      </div>

      <div className="hidden grid-cols-3 gap-4 lg:grid">
        <div className="col-span-2">
          <CashflowChart />
        </div>
        <WeekSummary />
      </div>

      <div className="flex flex-col gap-3">
        <SectionHeader title="Pesanan Terbaru" action="Lihat semua" to="/pesanan" />
        <div className="flex flex-col gap-2">
          {recentOrders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </div>
      </div>
    </PageLayout>
  )
}
