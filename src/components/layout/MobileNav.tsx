import { useState } from "react"
import { NavLink } from "react-router-dom"
import { Menu, Wallet } from "lucide-react"

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { settingsNav, sidebarGroups } from "@/lib/nav"
import { getSettings, initials } from "@/lib/settings"
import { cn } from "@/lib/utils"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const { adminName } = getSettings()

  const link = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors",
      isActive
        ? "bg-accent text-accent-foreground"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka menu"
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
      >
        <Menu className="size-5" />
      </button>

      <SheetContent side="left" className="w-[280px]! gap-0 p-0 [&>[data-slot=sheet-scroll]]:gap-0">
        <SheetHeader className="border-b border-border px-4 py-4">
          <SheetTitle className="flex items-center gap-2.5 text-base">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Wallet className="size-[18px]" />
            </span>
            Lima Putra
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-1 flex-col gap-4 px-3 py-4">
          {sidebarGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <p className="px-3 pb-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground/70 uppercase">
                {group.label}
              </p>
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={link}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="size-5 shrink-0" />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="flex flex-col gap-2 border-t border-border px-3 py-4">
          <NavLink
            to={settingsNav.to}
            className={link}
            onClick={() => setOpen(false)}
          >
            <settingsNav.icon className="size-5 shrink-0" />
            {settingsNav.label}
          </NavLink>
          <div className="flex items-center gap-2.5 rounded-xl bg-muted p-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
              {initials(adminName)}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium">{adminName}</p>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
