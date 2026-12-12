import type { StockItem } from "@/lib/data"
import { enqueueDiff } from "@/lib/outbox"

const KEY = "ledger.stock"

export function getStock(): StockItem[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as StockItem[]
  } catch {
    return []
  }
}

export function saveStock(items: StockItem[]) {
  const prev = getStock()
  localStorage.setItem(KEY, JSON.stringify(items))
  enqueueDiff("stock", prev, items)
}

export type StockMovement = {
  id: string
  stockId: string
  name: string
  unit: string
  type: "in" | "out"
  qty: number
  date: string
  price?: number
}

const MOVE_KEY = "ledger.stock.movements"

export function getMovements(): StockMovement[] {
  const raw = localStorage.getItem(MOVE_KEY)
  if (!raw) return []
  try {
    const items = JSON.parse(raw) as StockMovement[]
    return items.map((item) => ({ ...item, unit: item.unit ?? "" }))
  } catch {
    return []
  }
}

export function saveMovements(movements: StockMovement[]) {
  const prev = getMovements()
  localStorage.setItem(MOVE_KEY, JSON.stringify(movements))
  enqueueDiff("stock_movements", prev, movements)
}

// Kurangi stok bahan yang terhubung ke item katalog saat pesanan dibuat.
export function consumeStock(lines: { stockId?: string; qty: number }[]) {
  const totals = new Map<string, number>()
  for (const line of lines) {
    if (!line.stockId || line.qty <= 0) continue
    totals.set(line.stockId, (totals.get(line.stockId) ?? 0) + line.qty)
  }
  if (totals.size === 0) return

  const stock = getStock()
  const next = stock.map((item) =>
    totals.has(item.id)
      ? { ...item, qty: Math.max(item.qty - totals.get(item.id)!, 0) }
      : item
  )
  const date = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
  const movements: StockMovement[] = [...totals].flatMap(([stockId, qty]) => {
    const item = stock.find((s) => s.id === stockId)
    if (!item) return []
    return [{
      id: `M${Date.now()}${stockId}`,
      stockId,
      name: item.name,
      unit: item.unit,
      type: "out" as const,
      qty,
      price: item.price,
      date,
    }]
  })

  saveStock(next)
  saveMovements([...movements, ...getMovements()])
}
