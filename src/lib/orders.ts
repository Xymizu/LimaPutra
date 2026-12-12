import { orders as seed, type RecentOrder } from "@/lib/data"

const KEY = "ledger.orders"

export function getOrders(): RecentOrder[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return seed
  try {
    const items = JSON.parse(raw) as RecentOrder[]
    return items.map((item) => ({ ...item, date: item.date ?? "-" }))
  } catch {
    return seed
  }
}

export function saveOrders(orders: RecentOrder[]) {
  localStorage.setItem(KEY, JSON.stringify(orders))
}
