import type { CatalogItem, CatalogOption, StockLink } from "@/lib/data"
import { enqueueDiff } from "@/lib/outbox"

export type { CatalogItem }

const KEY = "ledger.catalog"

type LegacyLink = { stockId?: string; stockPerUnit?: number }

type RawOption = Omit<CatalogOption, "stockLinks"> & LegacyLink & {
  stockLinks?: StockLink[]
}

type RawItem = Omit<CatalogItem, "options" | "stockLinks"> &
  LegacyLink & {
    stockLinks?: StockLink[]
    options?: RawOption[]
  }

function normalizeLinks(
  links: StockLink[] | undefined,
  legacy: LegacyLink
): StockLink[] {
  if (links) return links
  if (legacy.stockId) {
    return [{ stockId: legacy.stockId, perUnit: legacy.stockPerUnit ?? 1 }]
  }
  return []
}

export function getCatalog(): CatalogItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const items: RawItem[] = JSON.parse(raw)
      return items.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        unit: item.unit,
        price: item.price,
        cutType: item.cutType ?? "percent",
        cutValue: item.cutValue ?? 0,
        image: item.image ?? "",
        stockLinks: normalizeLinks(item.stockLinks, item),
        options: (item.options ?? []).map((opt) => ({
          name: opt.name,
          price: opt.price,
          stockLinks: normalizeLinks(opt.stockLinks, opt),
        })),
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
