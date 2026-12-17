import { useState } from "react"
import { Download } from "lucide-react"

import { BalanceCard } from "@/components/dashboard/BalanceCard"
import { CashflowChart } from "@/components/dashboard/CashflowChart"
import { SectionHeader } from "@/components/dashboard/SectionHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { PocketCard } from "@/components/finance/PocketCard"
import { TransactionTable } from "@/components/finance/TransactionTable"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { SearchInput } from "@/components/shared/SearchInput"
import { FilterChips } from "@/components/shared/FilterChips"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getSummary, getTransactions } from "@/lib/finance"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Transaction } from "@/lib/data"

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

function dateISO(date: string) {
  const match = date.match(/(\d+)\s+(\w+)\s+(\d{4})/)
  if (!match) return ""
  const month = months.findIndex((m) => m.toLowerCase() === match[2].slice(0, 3))
  if (month < 0) return ""
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`
}

const typeOptions = ["Semua", "Masuk", "Keluar"] as const
type TypeFilter = (typeof typeOptions)[number]

export function KeuanganPage() {
  const [date, setDate] = useState("")
  const [type, setType] = useState<TypeFilter>("Semua")
  const [query, setQuery] = useState("")

  const summary = getSummary()
  const filtered: Transaction[] = getTransactions().filter((t) => {
    const q = query.toLowerCase()
    const matchQuery =
      !q ||
      t.description.toLowerCase().includes(q) ||
      t.method.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q)
    const matchDate = !date || dateISO(t.date) === date
    const matchType =
      type === "Semua" || (type === "Masuk" ? t.type === "masuk" : t.type === "keluar")
    return matchQuery && matchDate && matchType
  })

  function downloadReport() {
    const rows = [
      ["Tanggal", "Deskripsi", "Tipe", "Metode", "Jumlah"],
      ...filtered.map((t) => [t.date, t.description, t.type, t.method, String(t.amount)]),
    ]
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `laporan-${date || "semua"}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <PageLayout
      header={
        <>
          <PageToolbar title="Keuangan" subtitle="Arus kas & laporan">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Cari transaksi..."
              className="w-56"
            />
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 w-40"
            />
            <FilterChips options={typeOptions} value={type} onChange={setType} />
            <Button variant="outline" className="h-10 gap-2" onClick={downloadReport}>
              <Download className="size-4" />
              Laporan
            </Button>
          </PageToolbar>

          <PageTopBar className="lg:hidden">
            <PageHeader title="Keuangan" subtitle="Arus kas & laporan" />
            <div className="flex flex-col gap-3">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Cari transaksi..."
              />
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10"
              />
              <FilterChips options={typeOptions} value={type} onChange={setType} />
              <Button variant="outline" className="h-10 gap-2" onClick={downloadReport}>
                <Download className="size-4" />
                Laporan
              </Button>
            </div>
          </PageTopBar>

          <div className="mt-4">
            <BalanceCard />
          </div>
        </>
      }
    >

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        <StatCard label="Pemasukan" value={formatRupiah(summary.masuk)} note="dari pembayaran order" />
        <StatCard label="Pengeluaran" value={formatRupiah(summary.keluar)} note="beli stok" />
        <StatCard label="Laba Bersih" value={formatRupiah(summary.laba)} note="pemasukan − pengeluaran" />
        <StatCard label="Belum Bayar" value={formatRupiah(summary.belumBayar)} note="sisa tagihan" />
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
        <TransactionTable items={filtered} />
      </div>

      <div className="flex flex-col gap-3 lg:hidden">
        <SectionHeader title="Transaksi Terbaru" />
        <div className="flex flex-col gap-2">
          {filtered.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
              Tidak ada transaksi.
            </p>
          ) : (
            filtered.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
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
                  "shrink-0 pl-2 text-sm font-semibold",
                  t.type === "masuk" ? "text-success" : "text-destructive"
                )}
              >
                {formatRupiah(t.amount)}
              </p>
            </div>
            ))
          )}
        </div>
      </div>
    </PageLayout>
  )
}
