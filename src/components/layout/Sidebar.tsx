import { NavLink } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen, Wallet } from "lucide-react";

import { settingsNav, sidebarGroups, type NavItem } from "@/lib/nav";
import { getSettings, initials } from "@/lib/settings";
import { cn } from "@/lib/utils";

function navLinkClass(collapsed: boolean) {
  return ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex h-10 items-center rounded-lg text-sm font-medium transition-colors",
      collapsed ? "justify-center" : "gap-2.5 px-3",
      isActive
        ? "bg-sidebar-accent text-sidebar-accent-foreground"
        : "text-muted-foreground hover:bg-muted hover:text-foreground",
    );
}

function NavRow({
  item: { to, label, icon: Icon },
  collapsed,
}: {
  item: NavItem;
  collapsed: boolean;
}) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      title={collapsed ? label : undefined}
      className={navLinkClass(collapsed)}
    >
      <Icon className="size-5 shrink-0" />
      {!collapsed && label}
    </NavLink>
  );
}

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
        collapsed ? "w-[76px] px-3" : "w-[260px] px-4",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center px-1",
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
          collapsed ? "justify-center" : "gap-2 px-3",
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

      <nav className="mt-5 flex flex-1 flex-col gap-4 overflow-y-auto">
        {sidebarGroups.map((group, index) => (
          <div
            key={group.label}
            className={cn(
              "flex flex-col gap-1",
              collapsed && index > 0 && "border-t border-sidebar-border pt-4",
            )}
          >
            {!collapsed && (
              <p className="px-3 pb-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground/70 uppercase">
                {group.label}
              </p>
            )}
            {group.items.map((item) => (
              <NavRow key={item.to} item={item} collapsed={collapsed} />
            ))}
          </div>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-2 pt-4">
        <NavRow item={settingsNav} collapsed={collapsed} />
        <div
          className={cn(
            "flex items-center rounded-xl bg-muted p-2",
            collapsed ? "justify-center" : "gap-2.5",
          )}
          title={collapsed ? `${adminName} · Admin` : undefined}
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {initials(adminName)}
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium">{adminName}</p>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
