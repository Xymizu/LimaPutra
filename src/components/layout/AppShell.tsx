import { useState } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { Plus } from "lucide-react"

import { BottomNav } from "@/components/layout/BottomNav"
import { Sidebar } from "@/components/layout/Sidebar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const SIDEBAR_KEY = "ledger.sidebar.collapsed"

export function AppShell() {
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_KEY) === "1"
  )

  function toggle() {
    setCollapsed((prev) => {
      const next = !prev
      localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0")
      return next
    })
  }

  return (
    <div className="min-h-svh bg-muted">
      <Sidebar
        className="fixed inset-y-0 left-0 hidden lg:flex"
        collapsed={collapsed}
        onToggle={toggle}
      />
      <div
        className={cn(
          "transition-[padding] duration-200",
          collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]"
        )}
      >
        <main className="mx-auto max-w-[1280px] px-5 pt-5 pb-24 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
      <BottomNav className="fixed inset-x-0 bottom-0 lg:hidden" />
      {pathname !== "/input-pesanan" && (
        <Button
          asChild
          size="lg"
          className="fixed right-4 bottom-20 z-40 rounded-full shadow-lg lg:hidden"
        >
          <Link to="/input-pesanan">
            <Plus className="size-5" />
            Input Pesanan
          </Link>
        </Button>
      )}
    </div>
  )
}
