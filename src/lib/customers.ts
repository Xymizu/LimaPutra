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

export function newCustomerId(list: Customer[] = getCustomers()) {
  const max = list.reduce((m, c) => Math.max(m, Number(c.id.replace(/\D/g, "")) || 0), 0)
  return `C${String(max + 1).padStart(3, "0")}`
}

// Catat order ke data pelanggan: pakai id bila ada, selain itu cocokkan nama.
export function recordCustomerOrder(
  input: { name: string; phone?: string; role: Customer["role"]; customerId?: string },
  amount: number
) {
  const list = getCustomers()
  const existing =
    (input.customerId && list.find((c) => c.id === input.customerId)) ||
    list.find((c) => c.name.trim().toLowerCase() === input.name.trim().toLowerCase())

  if (existing) {
    saveCustomers(
      list.map((c) =>
        c.id !== existing.id
          ? c
          : {
              ...c,
              phone: c.phone && c.phone !== "-" ? c.phone : input.phone?.trim() || c.phone,
              orders: c.orders + 1,
              totalSpent: c.totalSpent + amount,
            }
      )
    )
    return existing.id
  }

  const id = newCustomerId(list)
  saveCustomers([
    {
      id,
      name: input.name.trim(),
      phone: input.phone?.trim() || "-",
      address: "-",
      member: false,
      role: input.role,
      orders: 1,
      totalSpent: amount,
    },
    ...list,
  ])
  return id
}
