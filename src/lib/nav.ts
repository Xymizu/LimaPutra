import {
  ClipboardList,
  LayoutDashboard,
  ListOrdered,
  Package,
  Plus,
  Settings,
  Tags,
  Users,
  Wallet,
} from "lucide-react"

export type NavItem = {
  to: string
  label: string
  icon: typeof LayoutDashboard
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const sidebarGroups: NavGroup[] = [
  {
    label: "Utama",
    items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Operasional",
    items: [
      { to: "/input-pesanan", label: "Input Pesanan", icon: Plus },
      { to: "/pesanan", label: "Pesanan", icon: ClipboardList },
      { to: "/antrean", label: "Antrean", icon: ListOrdered },
    ],
  },
  {
    label: "Keuangan",
    items: [{ to: "/keuangan", label: "Keuangan", icon: Wallet }],
  },
  {
    label: "Data",
    items: [
      { to: "/pelanggan", label: "Pelanggan", icon: Users },
      { to: "/stok", label: "Stok", icon: Package },
      { to: "/katalog", label: "Katalog", icon: Tags },
    ],
  },
]

export const settingsNav: NavItem = {
  to: "/pengaturan",
  label: "Pengaturan",
  icon: Settings,
}
