export type TableName =
  | "catalog"
  | "customers"
  | "orders"
  | "stock"
  | "stock_movements"
  | "settings"

export type PendingRow = Record<string, unknown> & { id: string; deletedAt?: string }

type Outbox = Partial<Record<TableName, Record<string, PendingRow>>>

const KEY = "ledger.outbox"

let paused = false

export function withSyncPaused<T>(fn: () => T): T {
  paused = true
  try {
    return fn()
  } finally {
    paused = false
  }
}

export function isSyncPaused() {
  return paused
}

function read(): Outbox {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Outbox
  } catch {
    return {}
  }
}

function write(outbox: Outbox) {
  localStorage.setItem(KEY, JSON.stringify(outbox))
}

export function getOutbox(): Outbox {
  return read()
}

export function enqueueRows(table: TableName, rows: { id: string }[]) {
  if (isSyncPaused() || rows.length === 0) return
  const outbox = read()
  const bucket = (outbox[table] ??= {})
  for (const row of rows) bucket[row.id] = row as PendingRow
  write(outbox)
}

export function enqueueDeletes(table: TableName, ids: string[]) {
  if (isSyncPaused() || ids.length === 0) return
  const outbox = read()
  const bucket = (outbox[table] ??= {})
  const deletedAt = new Date().toISOString()
  for (const id of ids) bucket[id] = { id, deletedAt }
  write(outbox)
}

export function enqueueDiff(
  table: TableName,
  prev: { id: string }[],
  next: { id: string }[]
) {
  if (isSyncPaused()) return
  const before = new Map(prev.map((row) => [row.id, JSON.stringify(row)]))
  const changed = next.filter((row) => before.get(row.id) !== JSON.stringify(row))
  const nextIds = new Set(next.map((row) => row.id))
  const removed = prev.filter((row) => !nextIds.has(row.id)).map((row) => row.id)
  enqueueRows(table, changed)
  enqueueDeletes(table, removed)
}

export function enqueueSettings(settings: Record<string, unknown>) {
  enqueueRows("settings", [{ id: "default", ...settings }])
}

export function clearPending(table: TableName, ids: string[]) {
  const outbox = read()
  const bucket = outbox[table]
  if (!bucket) return
  for (const id of ids) delete bucket[id]
  if (Object.keys(bucket).length === 0) delete outbox[table]
  write(outbox)
}

export function hasPending(table: TableName, id: string) {
  return Boolean(read()[table]?.[id])
}

export function pendingCount() {
  return Object.values(read()).reduce(
    (sum, bucket) => sum + Object.keys(bucket ?? {}).length,
    0
  )
}
