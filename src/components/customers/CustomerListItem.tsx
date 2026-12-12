import { ChevronRight } from "lucide-react"

import type { Customer } from "@/lib/data"
import { cn } from "@/lib/utils"

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function CustomerListItem({
  customer,
  active,
  onClick,
}: {
  customer: Customer
  active?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:bg-muted/50",
        active ? "border-primary ring-1 ring-primary/30" : "border-border"
      )}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
        {initials(customer.name)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{customer.name}</p>
        <p className="truncate text-xs text-muted-foreground">{customer.phone}</p>
      </div>
      <span
        className={cn(
          "rounded-full px-2.5 py-1 text-xs font-medium",
          customer.role === "reseller"
            ? "bg-primary text-primary-foreground"
            : customer.member
              ? "bg-accent text-accent-foreground"
              : "bg-muted text-muted-foreground"
        )}
      >
        {customer.role === "reseller"
          ? "Reseller"
          : customer.member
            ? "Member"
            : "Reguler"}
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </button>
  )
}
