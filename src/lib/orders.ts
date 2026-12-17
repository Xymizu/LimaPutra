import type { RecentOrder } from "@/lib/data"
import { enqueueDiff } from "@/lib/outbox"

const KEY = "ledger.orders"

export function getOrders(): RecentOrder[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return []
  try {
    const items = JSON.parse(raw) as RecentOrder[]
    return items.map((item) => ({ ...item, date: item.date ?? "-" }))
  } catch {
    return []
  }
}

export function getPaid(order: RecentOrder): number {
  if (typeof order.paid === "number") return order.paid
  return order.status === "Selesai" || order.status === "Menunggu Diambil" ? order.amount : 0
}

export function nextOrderId() {
  const max = getOrders().reduce((m, o) => Math.max(m, Number(o.id) || 0), 1000)
  return String(max + 1)
}

export function todayLabel() {
  return new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function saveOrders(orders: RecentOrder[]) {
  const prev = getOrders()
  localStorage.setItem(KEY, JSON.stringify(orders))
  enqueueDiff("orders", prev, orders)
}
