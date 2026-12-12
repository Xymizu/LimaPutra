import { Bell } from "lucide-react"

import { getSettings, initials } from "@/lib/settings"

export function PageHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  const { adminName } = getSettings()
  return (
    <header className="flex items-center justify-between lg:hidden">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
          <Bell className="size-5" />
        </button>
        <div className="flex size-10 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
          {initials(adminName)}
        </div>
      </div>
    </header>
  )
}
