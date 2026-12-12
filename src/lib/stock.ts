import { stock as seed, type StockItem } from "@/lib/data"

const KEY = "ledger.stock"

export function getStock(): StockItem[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return seed
  try {
    return JSON.parse(raw) as StockItem[]
  } catch {
    return seed
  }
}

export function saveStock(items: StockItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items))
}

export type StockMovement = {
  id: string
  stockId: string
  name: string
  unit: string
  type: "in" | "out"
  qty: number
  date: string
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
  localStorage.setItem(MOVE_KEY, JSON.stringify(movements))
}
