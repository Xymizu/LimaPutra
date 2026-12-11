import { Outlet } from "react-router-dom"

import { BottomNav } from "@/components/layout/BottomNav"
import { Sidebar } from "@/components/layout/Sidebar"

export function AppShell() {
  return (
    <div className="min-h-svh bg-muted">
      <Sidebar className="fixed inset-y-0 left-0 hidden lg:flex" />
      <div className="lg:pl-[260px]">
        <main className="mx-auto max-w-[1280px] px-5 pt-5 pb-24 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
      <BottomNav className="fixed inset-x-0 bottom-0 lg:hidden" />
    </div>
  )
}
