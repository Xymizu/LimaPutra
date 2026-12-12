import { catalog as seed, type CatalogItem } from "@/lib/data"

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
    // fall through to seed
  }
  return seed
}

export function saveCatalog(items: CatalogItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items))
}
