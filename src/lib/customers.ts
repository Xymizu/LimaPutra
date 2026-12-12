import { customers as seed, type Customer } from "@/lib/data"

export type { Customer }

const KEY = "ledger.customers"

export function getCustomers(): Customer[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const list: Customer[] = JSON.parse(raw)
      return list.map((c) => ({ ...c, role: c.role ?? "umum" }))
    }
  } catch {
    // fall through to seed
  }
  return seed
}

export function saveCustomers(list: Customer[]) {
  localStorage.setItem(KEY, JSON.stringify(list))
}
