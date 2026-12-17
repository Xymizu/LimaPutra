import type { Transaction } from "@/lib/data"
import { getOrders } from "@/lib/orders"
import { getMovements } from "@/lib/stock"

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
const weekdays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]

function parseDate(date: string) {
  const match = date.trim().match(/(\d+)\s+(\w+)\s+(\d{4})/)
  if (!match) return 0
  const month = months.findIndex((m) => m.toLowerCase() === match[2].slice(0, 3).toLowerCase())
  if (month < 0) return 0
  return new Date(Number(match[3]), month, Number(match[1])).getTime()
}

function accountOf(method: string) {
  if (method === "QRIS") return "E-Wallet"
  if (method === "Transfer" || method === "Kartu") return "Rekening"
  return "Cash"
}

export function orderPaid(order: { paid?: number; amount: number; status: string }) {
  if (typeof order.paid === "number") return order.paid
  return order.status === "Selesai" || order.status === "Menunggu Diambil" ? order.amount : 0
}

export function getTransactions(): Transaction[] {
  const orders = getOrders().filter((o) => o.status !== "Batal")
  const income: Transaction[] = orders
    .filter((order) => orderPaid(order) > 0)
    .map((order) => ({
      id: `O-${order.id}`,
      date: order.paidAt ?? order.date,
      description: `Pembayaran Pesanan #${order.id}`,
      type: "masuk",
      amount: orderPaid(order),
      method: order.method ?? "Tunai",
    }))
  const expense: Transaction[] = getMovements()
    .filter((m) => m.type === "in" && m.qty * (m.price ?? 0) > 0)
    .map((m) => ({
      id: `S-${m.id}`,
      date: m.date,
      description: `Beli ${m.name}`,
      type: "keluar",
      amount: m.qty * (m.price ?? 0),
      method: "Tunai",
    }))
  return [...income, ...expense].sort((a, b) => parseDate(b.date) - parseDate(a.date))
}

export function getSummary() {
  const list = getTransactions()
  const masuk = list.filter((t) => t.type === "masuk").reduce((s, t) => s + t.amount, 0)
  const keluar = list.filter((t) => t.type === "keluar").reduce((s, t) => s + t.amount, 0)
  const belumBayar = getOrders()
    .filter((o) => o.status !== "Batal")
    .reduce((s, o) => s + Math.max(o.amount - orderPaid(o), 0), 0)
  const personal = getOrders()
    .filter((o) => o.status !== "Batal")
    .reduce((s, o) => s + (o.personalTotal ?? 0), 0)
  return {
    masuk,
    keluar,
    laba: masuk - keluar,
    belumBayar,
    personal,
    bisnis: masuk - keluar - personal,
  }
}

export function getAccounts() {
  const accounts = [
    { label: "Cash", value: 0 },
    { label: "E-Wallet", value: 0 },
    { label: "Rekening", value: 0 },
  ]
  for (const t of getTransactions()) {
    const account = accounts.find((a) => a.label === accountOf(t.method))
    if (!account) continue
    account.value += t.type === "masuk" ? t.amount : -t.amount
  }
  return accounts
}

export function getPockets() {
  const { bisnis, personal } = getSummary()
  return [
    { label: "Pocket Personal", value: personal, tone: "personal" as const },
    { label: "Pocket Bisnis", value: bisnis, tone: "business" as const },
  ]
}

export function getWeek() {
  const { masuk, keluar, laba, belumBayar } = getSummary()
  return [
    { label: "Pemasukan", value: formatCompact(masuk), tone: "text-success" },
    { label: "Pengeluaran", value: formatCompact(keluar), tone: "text-destructive" },
    { label: "Laba", value: formatCompact(laba), tone: "text-foreground" },
    { label: "Belum bayar", value: formatCompact(belumBayar), tone: "text-warning" },
  ]
}

export function getChart() {
  const list = getTransactions()
  const today = new Date()
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - i))
    const start = day.getTime()
    const end = start + 86_400_000
    const inDay = list.filter((t) => {
      const ts = parseDate(t.date)
      return ts >= start && ts < end
    })
    return {
      day: weekdays[day.getDay()],
      in: inDay.filter((t) => t.type === "masuk").reduce((s, t) => s + t.amount, 0),
      out: inDay.filter((t) => t.type === "keluar").reduce((s, t) => s + t.amount, 0),
    }
  })
}

function formatCompact(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`
}
