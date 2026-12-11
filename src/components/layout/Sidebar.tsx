import { NavLink } from "react-router-dom"
import { Wallet } from "lucide-react"

import { sidebarNav } from "@/lib/nav"
import { cn } from "@/lib/utils"

export function Sidebar({ className }: { className?: string }) {
  return (
    <aside
      className={cn(
        "w-[260px] flex-col border-r border-sidebar-border bg-sidebar px-5 py-5",
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Wallet className="size-[18px]" />
        </div>
        <span className="text-lg font-bold tracking-tight text-sidebar-foreground">
          Ledger
        </span>
      </div>

      <nav className="mt-6 flex flex-col gap-1">
        {sidebarNav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            <Icon className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 rounded-xl bg-muted p-2">
        <div className="flex size-9 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
          BS
        </div>
        <div className="leading-tight">
          <p className="text-sm font-medium">Budi Santoso</p>
          <p className="text-xs text-muted-foreground">Admin</p>
        </div>
      </div>
    </aside>
  )
}
