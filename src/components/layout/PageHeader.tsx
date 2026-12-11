import { Bell } from "lucide-react"

export function PageHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <header className="flex items-center justify-between lg:hidden">
      <div>
        <h1 className="text-lg font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        <button className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
          <Bell className="size-5" />
        </button>
        <div className="flex size-10 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
          BS
        </div>
      </div>
    </header>
  )
}
