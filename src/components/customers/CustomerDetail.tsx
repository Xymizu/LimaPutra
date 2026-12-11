import { Mail, MapPin, Phone } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import type { Customer } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export function CustomerDetail({ customer }: { customer: Customer }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
          {customer.name
            .split(" ")
            .map((p) => p[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-semibold">{customer.name}</h2>
          <span
            className={cn(
              "mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium",
              customer.member
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground"
            )}
          >
            {customer.member ? "Member" : "Reguler"}
          </span>
        </div>
      </div>

      <Separator className="my-4" />

      <div className="space-y-3 text-sm">
        <p className="flex items-center gap-2 text-muted-foreground">
          <Phone className="size-4" /> {customer.phone}
        </p>
        <p className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="size-4" /> {customer.address}
        </p>
        <p className="flex items-center gap-2 text-muted-foreground">
          <Mail className="size-4" /> {customer.id.toLowerCase()}@ledger.id
        </p>
      </div>

      <Separator className="my-4" />

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted p-3">
          <p className="text-xs text-muted-foreground">Total Pesanan</p>
          <p className="text-lg font-semibold">{customer.orders}</p>
        </div>
        <div className="rounded-xl bg-muted p-3">
          <p className="text-xs text-muted-foreground">Total Belanja</p>
          <p className="text-lg font-semibold">{formatRupiah(customer.totalSpent)}</p>
        </div>
      </div>
    </div>
  )
}
