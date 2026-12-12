import type { Customer } from "@/lib/data"
import { enqueueDiff } from "@/lib/outbox"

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
    // ignore corrupt cache
  }
  return []
}

export function saveCustomers(list: Customer[]) {
  const prev = getCustomers()
  localStorage.setItem(KEY, JSON.stringify(list))
  enqueueDiff("customers", prev, list)
}
