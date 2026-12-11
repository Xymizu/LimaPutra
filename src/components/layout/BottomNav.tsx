import { NavLink } from "react-router-dom"

import { bottomNav } from "@/lib/nav"
import { cn } from "@/lib/utils"

export function BottomNav({ className }: { className?: string }) {
  return (
    <nav
      className={cn(
        "grid grid-cols-5 border-t border-border bg-card px-2 py-2",
        className
      )}
    >
      {bottomNav.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center gap-1 text-[10px] font-medium transition-colors",
              isActive ? "text-primary" : "text-muted-foreground"
            )
          }
        >
          <Icon className="size-[22px]" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
