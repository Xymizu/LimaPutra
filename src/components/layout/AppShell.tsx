import { useEffect, useState } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { Plus } from "lucide-react"

import { Sidebar } from "@/components/layout/Sidebar"
import { Button } from "@/components/ui/button"
import { initSync, useSyncState } from "@/lib/sync"
import { cn } from "@/lib/utils"

const SIDEBAR_KEY = "ledger.sidebar.collapsed"

export function AppShell() {
  const { pathname } = useLocation()
  const { version } = useSyncState()
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(SIDEBAR_KEY) === "1"
  )

  useEffect(() => {
    initSync()
  }, [])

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
        <main className="mx-auto flex h-svh max-w-[1280px] flex-col px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:px-8 lg:pt-[calc(2rem+env(safe-area-inset-top))] lg:pb-[calc(2rem+env(safe-area-inset-bottom))]">
          <div key={version} className="flex min-h-0 flex-1 flex-col">
            <Outlet />
          </div>
        </main>
      </div>
      {pathname !== "/input-pesanan" && (
        <Button
          asChild
          size="lg"
          className="fixed right-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-40 rounded-full shadow-lg lg:hidden"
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
