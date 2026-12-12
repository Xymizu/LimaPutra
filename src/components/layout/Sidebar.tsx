import { NavLink } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen, Wallet } from "lucide-react";

import { sidebarNav } from "@/lib/nav";
import { getSettings, initials } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function Sidebar({
  className,
  collapsed = false,
  onToggle,
}: {
  className?: string;
  collapsed?: boolean;
  onToggle?: () => void;
}) {
  const { adminName } = getSettings();
  return (
    <aside
      className={cn(
        "flex-col border-r border-sidebar-border bg-sidebar py-5 transition-[width] duration-200",
        collapsed ? "w-[76px] px-3" : "w-[260px] px-5",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center",
          collapsed ? "justify-center" : "gap-2.5",
        )}
      >
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Wallet className="size-[18px]" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold tracking-tight text-sidebar-foreground">
            Lima Putra
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? "Perlebar sidebar" : "Minimize sidebar"}
        className={cn(
          "mt-4 flex h-9 items-center rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
          collapsed ? "justify-center" : "gap-2 px-2",
        )}
      >
        {collapsed ? (
          <PanelLeftOpen className="size-5" />
        ) : (
          <>
            <PanelLeftClose className="size-5 shrink-0" />
            <span>Minimize</span>
          </>
        )}
      </button>

      <nav className="mt-4 flex flex-col gap-1">
        {sidebarNav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                "flex h-11 items-center rounded-lg text-sm font-medium transition-colors",
                collapsed ? "justify-center" : "gap-2.5 px-3",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )
            }
          >
            <Icon className="size-5 shrink-0" />
            {!collapsed && label}
          </NavLink>
        ))}
      </nav>

      <div
        className={cn(
          "mt-auto flex items-center rounded-xl bg-muted p-2",
          collapsed ? "justify-center" : "gap-2.5",
        )}
        title={collapsed ? `${adminName} · Admin` : undefined}
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
          {initials(adminName)}
        </div>
        {!collapsed && (
          <div className="leading-tight">
            <p className="text-sm font-medium">{adminName}</p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
        )}
      </div>
    </aside>
  );
}
