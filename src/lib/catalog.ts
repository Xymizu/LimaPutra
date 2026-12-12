import type { CatalogItem } from "@/lib/data"
import { enqueueDiff } from "@/lib/outbox"

export type { CatalogItem }

const KEY = "ledger.catalog"

export function getCatalog(): CatalogItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const items: CatalogItem[] = JSON.parse(raw)
      return items.map((item) => ({
        ...item,
        options: item.options ?? [],
        cutType: item.cutType ?? "percent",
        cutValue: item.cutValue ?? 0,
        image: item.image ?? "",
      }))
    }
  } catch {
    // ignore corrupt cache
  }
  return []
}

export function saveCatalog(items: CatalogItem[]) {
  const prev = getCatalog()
  localStorage.setItem(KEY, JSON.stringify(items))
  enqueueDiff("catalog", prev, items)
}
