import type { ReactNode } from "react"

export function PageToolbar({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="hidden items-center justify-between lg:flex">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children && (
        <div className="flex flex-wrap items-center justify-end gap-3">{children}</div>
      )}
    </div>
  )
}
