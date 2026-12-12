import { dashboard } from "@/lib/data"
import { formatRupiah } from "@/lib/format"

export function BalanceCard() {
  return (
    <section className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-lg shadow-primary/20 lg:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-primary-foreground/75">Total Saldo</p>
          <p className="text-3xl font-bold tracking-tight">
            {formatRupiah(dashboard.saldo)}
          </p>
        </div>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-3 lg:gap-10">
          {dashboard.accounts.map((acc) => (
            <div key={acc.label}>
              <p className="text-xs text-primary-foreground/70">{acc.label}</p>
              <p className="text-sm font-semibold">{formatRupiah(acc.value)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
