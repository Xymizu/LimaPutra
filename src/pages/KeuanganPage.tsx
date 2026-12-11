import { Download } from "lucide-react"

import { BalanceCard } from "@/components/dashboard/BalanceCard"
import { CashflowChart } from "@/components/dashboard/CashflowChart"
import { SectionHeader } from "@/components/dashboard/SectionHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { PageHeader } from "@/components/layout/PageHeader"
import { PocketCard } from "@/components/finance/PocketCard"
import { TransactionTable } from "@/components/finance/TransactionTable"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { Button } from "@/components/ui/button"
import { transactions } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export function KeuanganPage() {
  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader title="Keuangan" subtitle="Arus kas & laporan" />

      <PageToolbar title="Keuangan" subtitle="Arus kas & laporan">
        <Button variant="outline" className="h-10 gap-2">
          <Download className="size-4" />
          Laporan
        </Button>
      </PageToolbar>

      <BalanceCard />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        <StatCard label="Pemasukan" value="Rp 12.450.000" delta="+12%" trend="up" />
        <StatCard label="Pengeluaran" value="Rp 4.180.000" delta="-5%" trend="down" />
        <StatCard label="Laba Bersih" value="Rp 8.270.000" delta="+8%" trend="up" />
        <StatCard label="Belum Bayar" value="Rp 1.250.000" delta="5 pesanan" trend="down" />
      </div>

      <div className="lg:hidden">
        <PocketCard />
      </div>

      <div className="hidden grid-cols-3 gap-5 lg:grid">
        <div className="col-span-2">
          <CashflowChart />
        </div>
        <PocketCard />
      </div>

      <div className="hidden lg:block">
        <TransactionTable />
      </div>

      <div className="flex flex-col gap-3 lg:hidden">
        <SectionHeader title="Transaksi Terbaru" />
        <div className="flex flex-col gap-2">
          {transactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
            >
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  t.type === "masuk"
                    ? "bg-success-soft text-success"
                    : "bg-destructive/10 text-destructive"
                )}
              >
                {t.type === "masuk" ? "+" : "-"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{t.description}</p>
                <p className="text-xs text-muted-foreground">
                  {t.date} · {t.method}
                </p>
              </div>
              <p
                className={cn(
                  "text-sm font-semibold",
                  t.type === "masuk" ? "text-success" : "text-destructive"
                )}
              >
                {formatRupiah(t.amount)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
