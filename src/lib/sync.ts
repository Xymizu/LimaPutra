import { useSyncExternalStore } from "react"
import { createClient } from "@supabase/supabase-js"

import { getCatalog, saveCatalog } from "@/lib/catalog"
import { getCustomers, saveCustomers } from "@/lib/customers"
import { getOrders, saveOrders } from "@/lib/orders"
import { getMovements, getStock, saveMovements, saveStock } from "@/lib/stock"
import { getSettings, saveSettings, type ReceiptSettings, type Settings } from "@/lib/settings"
import {
  clearPending,
  enqueueRows,
  enqueueSettings,
  getOutbox,
  hasPending,
  withSyncPaused,
  type PendingRow,
  type TableName,
} from "@/lib/outbox"

export type SyncStatus = "disabled" | "offline" | "syncing" | "error" | "synced"

export type SyncState = {
  status: SyncStatus
  lastSyncedAt: string | null
  error: string | null
  version: number
}

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const client =
  url && key
    ? createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null

const lists: Record<
  Exclude<TableName, "settings">,
  { get: () => unknown[]; save: (rows: unknown[]) => void }
> = {
  catalog: {
    get: getCatalog,
    save: (rows) => saveCatalog(rows as Parameters<typeof saveCatalog>[0]),
  },
  customers: {
    get: getCustomers,
    save: (rows) => saveCustomers(rows as Parameters<typeof saveCustomers>[0]),
  },
  orders: {
    get: getOrders,
    save: (rows) => saveOrders(rows as Parameters<typeof saveOrders>[0]),
  },
  stock: {
    get: getStock,
    save: (rows) => saveStock(rows as Parameters<typeof saveStock>[0]),
  },
  stock_movements: {
    get: getMovements,
    save: (rows) => saveMovements(rows as Parameters<typeof saveMovements>[0]),
  },
}

const arrayTables = Object.keys(lists) as Exclude<TableName, "settings">[]
const allTables: TableName[] = [...arrayTables, "settings"]

const specs: Record<TableName, { columns: string[]; camel: Record<string, string> }> = {
  catalog: {
    columns: ["id", "name", "category", "unit", "price", "options", "cut_type", "cut_value", "image", "stock_id", "stock_per_unit", "stock_links"],
    camel: { cutType: "cut_type", cutValue: "cut_value", stockId: "stock_id", stockPerUnit: "stock_per_unit", stockLinks: "stock_links" },
  },
  customers: {
    columns: ["id", "name", "phone", "address", "member", "role", "orders", "total_spent"],
    camel: { totalSpent: "total_spent" },
  },
  orders: {
    columns: [
      "id", "customer", "customer_id", "service", "date", "deadline", "amount", "status", "note",
      "paid", "paid_at", "method", "personal_total", "items",
    ],
    camel: { customerId: "customer_id", paidAt: "paid_at", personalTotal: "personal_total" },
  },
  stock: {
    columns: ["id", "name", "category", "unit", "qty", "min_qty", "price"],
    camel: { minQty: "min_qty" },
  },
  stock_movements: {
    columns: ["id", "stock_id", "name", "unit", "type", "qty", "price", "date"],
    camel: { stockId: "stock_id" },
  },
  settings: {
    columns: ["id", "admin_name", "theme", "receipt"],
    camel: { adminName: "admin_name" },
  },
}

function toSnake(table: TableName, row: Record<string, unknown>) {
  const spec = specs[table]
  const camelOf = Object.fromEntries(
    Object.entries(spec.camel).map(([camel, snake]) => [snake, camel])
  )
  const out: Record<string, unknown> = {}
  for (const col of spec.columns) {
    const value = row[camelOf[col] ?? col]
    if (value !== undefined) out[col] = value
  }
  // order lama tanpa `paid` tetap dianggap lunas sesuai statusnya
  if (table === "orders" && out.paid === undefined) {
    out.paid =
      row.status === "Selesai" || row.status === "Menunggu Diambil" ? row.amount : 0
  }
  if (row.deletedAt) out.deleted_at = row.deletedAt
  return out
}

function fromSnake(table: TableName, row: Record<string, unknown>) {
  const spec = specs[table]
  const camelOf = Object.fromEntries(
    Object.entries(spec.camel).map(([camel, snake]) => [snake, camel])
  )
  const out: Record<string, unknown> = {}
  for (const col of spec.columns) {
    if (row[col] !== undefined) out[camelOf[col] ?? col] = row[col]
  }
  return out
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>
    return `{${Object.keys(obj).sort().map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`).join(",")}}`
  }
  return JSON.stringify(value)
}

let state: SyncState = {
  status: client ? "synced" : "disabled",
  lastSyncedAt: null,
  error: null,
  version: 0,
}

const listeners = new Set<() => void>()

function setState(patch: Partial<SyncState>) {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getSyncState() {
  return state
}

export function useSyncState() {
  return useSyncExternalStore(subscribe, getSyncState, getSyncState)
}

function bump() {
  setState({ version: state.version + 1 })
}

function idOf(row: unknown) {
  return String((row as { id: string }).id)
}

function applyRow(table: Exclude<TableName, "settings">, row: Record<string, unknown>) {
  const local = lists[table].get()
  const id = idOf(row)
  const index = local.findIndex((item) => idOf(item) === id)

  if (row.deleted_at) {
    if (index < 0) return false
    const next = local.filter((item) => idOf(item) !== id)
    withSyncPaused(() => lists[table].save(next))
    return true
  }

  const mapped = fromSnake(table, row)
  const next = local.slice()
  if (index >= 0) next[index] = mapped
  else next.push(mapped)
  if (canonical(next) === canonical(local)) return false
  withSyncPaused(() => lists[table].save(next))
  return true
}

function applySettingsRow(row: Record<string, unknown>) {
  if (row.deleted_at) return false
  const current = getSettings()
  const next: Settings = {
    adminName: String(row.admin_name ?? current.adminName),
    theme: row.theme === "dark" ? "dark" : "light",
    accent: current.accent,
    receipt: {
      ...current.receipt,
      ...((row.receipt ?? {}) as Partial<ReceiptSettings>),
    },
    printer: current.printer,
  }
  if (canonical(next) === canonical(current)) return false
  withSyncPaused(() => saveSettings(next))
  return true
}

async function flushOutbox() {
  const outbox = getOutbox()
  for (const table of allTables) {
    const rows = Object.values(outbox[table] ?? {}) as PendingRow[]
    if (rows.length === 0) continue
    const upserts = rows.filter((row) => !row.deletedAt)
    if (upserts.length > 0) {
      const payload = upserts.map((row) => toSnake(table, row))
      const { error } = await client!.from(table).upsert(payload, { onConflict: "id" })
      if (error) throw new Error(`${table}: ${error.message}`)
      clearPending(table, upserts.map((row) => row.id))
    }
    // tombstone = UPDATE, bukan upsert: upsert butuh kolom NOT NULL yang tidak ada
    for (const row of rows.filter((item) => item.deletedAt)) {
      const { error } = await client!
        .from(table)
        .update({ deleted_at: row.deletedAt })
        .eq("id", row.id)
      if (error) throw new Error(`${table}: ${error.message}`)
      clearPending(table, [row.id])
    }
  }
}

async function seedRemote() {
  for (const table of arrayTables) {
    const local = lists[table].get()
    if (local.length === 0) continue
    const { count, error } = await client!.from(table).select("id", {
      count: "exact",
      head: true,
    })
    if (error) throw new Error(`${table}: ${error.message}`)
    if (!count) enqueueRows(table, local as { id: string }[])
  }

  if (hasPending("settings", "default")) return
  const local = getSettings()
  const { data, error } = await client!
    .from("settings")
    .select("admin_name")
    .eq("id", "default")
    .maybeSingle()
  if (error) throw new Error(`settings: ${error.message}`)
  // shortcut: hanya seed settings bila remote masih default atau belum ada
  if (!data || (data.admin_name === "Admin" && local.adminName !== "Admin")) {
    enqueueSettings(local as unknown as Record<string, unknown>)
  }
}

async function pullTable(table: Exclude<TableName, "settings">) {
  const { data, error } = await client!.from(table).select("*")
  if (error) throw new Error(`${table}: ${error.message}`)

  const local = lists[table].get()
  const byId = new Map<string, unknown>()
  const order: string[] = []
  for (const item of local) {
    const id = idOf(item)
    byId.set(id, item)
    order.push(id)
  }

  for (const row of (data ?? []) as Record<string, unknown>[]) {
    const id = String(row.id)
    if (hasPending(table, id)) continue
    if (row.deleted_at) {
      byId.delete(id)
      continue
    }
    if (!byId.has(id)) order.push(id)
    byId.set(id, fromSnake(table, row))
  }

  const next = order.map((id) => byId.get(id)).filter((row) => row !== undefined)
  if (canonical(next) === canonical(local)) return false
  withSyncPaused(() => lists[table].save(next))
  return true
}

async function pullSettings() {
  const { data, error } = await client!
    .from("settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle()
  if (error) throw new Error(`settings: ${error.message}`)
  if (!data || hasPending("settings", "default")) return false
  return applySettingsRow(data as Record<string, unknown>)
}

async function pullAll() {
  let changed = false
  for (const table of arrayTables) {
    if (await pullTable(table)) changed = true
  }
  if (await pullSettings()) changed = true
  return changed
}

let syncing = false

export async function syncNow() {
  if (!client || syncing) return
  if (!navigator.onLine) {
    setState({ status: "offline" })
    return
  }
  syncing = true
  setState({ status: "syncing", error: null })
  try {
    await seedRemote()
    await flushOutbox()
    const changed = await pullAll()
    setState({
      status: "synced",
      lastSyncedAt: new Date().toISOString(),
      error: null,
      version: state.version + (changed ? 1 : 0),
    })
  } catch (error) {
    setState({
      status: "error",
      error: error instanceof Error ? error.message : "Sync gagal",
    })
  } finally {
    syncing = false
  }
}

function handleRealtime(table: TableName, payload: {
  eventType: string
  new: Record<string, unknown>
  old: Record<string, unknown>
}) {
  if (payload.eventType === "DELETE") {
    const id = payload.old?.id
    if (!id || table === "settings") return
    const local = lists[table].get()
    const next = local.filter((item) => idOf(item) !== String(id))
    if (next.length === local.length) return
    withSyncPaused(() => lists[table].save(next))
    bump()
    return
  }

  const row = payload.new
  if (!row?.id || hasPending(table, String(row.id))) return
  if (table === "settings") {
    if (row.id !== "default") return
    if (applySettingsRow(row)) bump()
    return
  }
  if (applyRow(table, row)) bump()
}

let initialized = false

// buang data demo versi lama dari cache lokal sekali saja
function purgeDemoData() {
  if (localStorage.getItem("ledger.demo.purged")) return
  const ids: Record<string, Set<string>> = {
    catalog: new Set(["P001", "P002", "P003", "P004", "P005", "P006"]),
    customers: new Set(["C001", "C002", "C003", "C004", "C005", "C006"]),
    orders: new Set(["1017", "1018", "1019", "1020", "1021", "1022", "1023", "1024"]),
    stock: new Set(["S001", "S002", "S003", "S004", "S005", "S006"]),
  }
  const keys: Record<string, string> = {
    catalog: "ledger.catalog",
    customers: "ledger.customers",
    orders: "ledger.orders",
    stock: "ledger.stock",
  }
  for (const [table, key] of Object.entries(keys)) {
    const raw = localStorage.getItem(key)
    if (!raw) continue
    try {
      const list = JSON.parse(raw)
      if (!Array.isArray(list)) continue
      const next = list.filter((row: { id?: unknown }) => !ids[table].has(String(row.id)))
      if (next.length !== list.length) localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // ignore corrupt cache
    }
  }
  const settings = localStorage.getItem("ledger.settings")
  if (settings) {
    try {
      const parsed = JSON.parse(settings) as { adminName?: string }
      if (parsed.adminName === "Budi Santoso") {
        localStorage.setItem(
          "ledger.settings",
          JSON.stringify({ ...parsed, adminName: "Admin" })
        )
      }
    } catch {
      // ignore corrupt cache
    }
  }
  const outboxRaw = localStorage.getItem("ledger.outbox")
  if (outboxRaw) {
    try {
      const outbox = JSON.parse(outboxRaw) as Partial<Record<string, Record<string, unknown>>>
      for (const [table, bucket] of Object.entries(outbox)) {
        if (!bucket || !ids[table]) continue
        for (const id of Object.keys(bucket)) {
          if (ids[table].has(id)) delete bucket[id]
        }
      }
      localStorage.setItem("ledger.outbox", JSON.stringify(outbox))
    } catch {
      // ignore corrupt outbox
    }
  }
  localStorage.setItem("ledger.demo.purged", "1")
}

purgeDemoData()

export function initSync() {
  if (initialized || !client) return
  initialized = true

  const channel = client.channel("ledger-sync")
  for (const table of allTables) {
    channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table },
      (payload) => handleRealtime(table, payload as never)
    )
  }
  channel.subscribe()

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void syncNow()
  })
  window.addEventListener("online", () => void syncNow())
  window.addEventListener("offline", () => setState({ status: "offline" }))
  setInterval(() => void syncNow(), 60 * 60 * 1000)

  void syncNow()
}
