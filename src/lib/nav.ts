import {
  ClipboardList,
  LayoutDashboard,
  Package,
  Plus,
  Users,
  Wallet,
} from "lucide-react"

export type NavItem = {
  to: string
  label: string
  icon: typeof LayoutDashboard
}

export const sidebarNav: NavItem[] = [
  { to: "/input-pesanan", label: "Input Pesanan", icon: Plus },
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pesanan", label: "Pesanan", icon: ClipboardList },
  { to: "/keuangan", label: "Keuangan", icon: Wallet },
  { to: "/pelanggan", label: "Pelanggan", icon: Users },
  { to: "/stok", label: "Stok", icon: Package },
]

export const bottomNav: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pesanan", label: "Pesanan", icon: ClipboardList },
  { to: "/keuangan", label: "Keuangan", icon: Wallet },
  { to: "/pelanggan", label: "Pelanggan", icon: Users },
  { to: "/stok", label: "Stok", icon: Package },
]
