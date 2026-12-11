export type OrderStatus = "Proses" | "Selesai" | "Menunggu" | "Batal"

export type RecentOrder = {
  id: string
  customer: string
  service: string
  deadline: string
  amount: number
  status: OrderStatus
}

export const dashboard = {
  saldo: 8_270_000,
  accounts: [
    { label: "Cash", value: 2_450_000 },
    { label: "E-Wallet", value: 3_820_000 },
    { label: "Rekening", value: 2_000_000 },
  ],
  kpi: [
    { label: "Pemasukan", value: "Rp 12.450.000", delta: "+12%", trend: "up" as const },
    { label: "Pengeluaran", value: "Rp 4.180.000", delta: "-5%", trend: "down" as const },
    { label: "Laba Bersih", value: "Rp 8.270.000", delta: "+8%", trend: "up" as const },
    { label: "Pesanan Aktif", value: "38", delta: "+3", trend: "up" as const },
  ],
  week: [
    { label: "Pemasukan", value: "Rp 12.450.000", tone: "text-success" },
    { label: "Pengeluaran", value: "Rp 4.180.000", tone: "text-destructive" },
    { label: "Orderan", value: "38 pesanan", tone: "text-foreground" },
    { label: "Belum bayar", value: "Rp 1.250.000", tone: "text-warning" },
  ],
  chart: [
    { day: "Sen", in: 1_450_000, out: 620_000 },
    { day: "Sel", in: 2_100_000, out: 480_000 },
    { day: "Rab", in: 1_780_000, out: 750_000 },
    { day: "Kam", in: 2_640_000, out: 910_000 },
    { day: "Jum", in: 2_020_000, out: 560_000 },
    { day: "Sab", in: 1_560_000, out: 480_000 },
    { day: "Min", in: 900_000, out: 380_000 },
  ],
  recentOrders: [
    {
      id: "1024",
      customer: "Budi Santoso",
      service: "Spanduk",
      deadline: "12 Des",
      amount: 450_000,
      status: "Proses",
    },
    {
      id: "1023",
      customer: "Siti Aminah",
      service: "Laundry Express",
      deadline: "Hari ini",
      amount: 120_000,
      status: "Selesai",
    },
    {
      id: "1022",
      customer: "Andi Wijaya",
      service: "Banner Roll",
      deadline: "14 Des",
      amount: 320_000,
      status: "Menunggu",
    },
  ] satisfies RecentOrder[],
}

export const orders: RecentOrder[] = [
  { id: "1024", customer: "Budi Santoso", service: "Spanduk", deadline: "12 Des", amount: 450_000, status: "Proses" },
  { id: "1023", customer: "Siti Aminah", service: "Laundry Express", deadline: "Hari ini", amount: 120_000, status: "Selesai" },
  { id: "1022", customer: "Andi Wijaya", service: "Banner Roll", deadline: "14 Des", amount: 320_000, status: "Menunggu" },
  { id: "1021", customer: "Rina Dewi", service: "Stiker Vinyl", deadline: "13 Des", amount: 275_000, status: "Selesai" },
  { id: "1020", customer: "Joko Prasetyo", service: "Kaos Sablon", deadline: "15 Des", amount: 650_000, status: "Proses" },
  { id: "1019", customer: "Maya Sari", service: "Spanduk + Mata Ayam", deadline: "11 Des", amount: 890_000, status: "Selesai" },
  { id: "1018", customer: "Dedi Kurniawan", service: "Banner Roll", deadline: "16 Des", amount: 210_000, status: "Batal" },
]

export type Customer = {
  id: string
  name: string
  phone: string
  address: string
  member: boolean
  orders: number
  totalSpent: number
}

export const customers: Customer[] = [
  { id: "C001", name: "Budi Santoso", phone: "0812-3456-7890", address: "Jl. Merdeka No. 12", member: true, orders: 24, totalSpent: 8_450_000 },
  { id: "C002", name: "Siti Aminah", phone: "0813-2211-3344", address: "Jl. Kenanga No. 8", member: true, orders: 18, totalSpent: 5_200_000 },
  { id: "C003", name: "Andi Wijaya", phone: "0857-8899-0011", address: "Jl. Ahmad Yani No. 45", member: false, orders: 9, totalSpent: 2_150_000 },
  { id: "C004", name: "Rina Dewi", phone: "0821-5566-7788", address: "Jl. Sudirman No. 3", member: true, orders: 31, totalSpent: 12_800_000 },
  { id: "C005", name: "Joko Prasetyo", phone: "0819-1234-5678", address: "Jl. Diponegoro No. 21", member: false, orders: 6, totalSpent: 1_320_000 },
  { id: "C006", name: "Maya Sari", phone: "0812-9988-7766", address: "Jl. Gatot Subroto No. 17", member: true, orders: 15, totalSpent: 4_600_000 },
]

export type StockItem = {
  id: string
  name: string
  category: string
  unit: string
  qty: number
  minQty: number
  price: number
}

export const stock: StockItem[] = [
  { id: "S001", name: "Kertas Art 260gsm", category: "Kertas", unit: "rim", qty: 4, minQty: 10, price: 320_000 },
  { id: "S002", name: "Kertas Vinyl", category: "Kertas", unit: "roll", qty: 7, minQty: 5, price: 450_000 },
  { id: "S003", name: "Tinta Solvent Cyan", category: "Tinta", unit: "liter", qty: 2, minQty: 4, price: 180_000 },
  { id: "S004", name: "Tinta Solvent Magenta", category: "Tinta", unit: "liter", qty: 6, minQty: 4, price: 180_000 },
  { id: "S005", name: "Mata Ayam", category: "Finishing", unit: "pcs", qty: 120, minQty: 50, price: 5_000 },
  { id: "S006", name: "Ring Kawat", category: "Finishing", unit: "pcs", qty: 18, minQty: 25, price: 12_000 },
]

export type Transaction = {
  id: string
  date: string
  description: string
  type: "masuk" | "keluar"
  amount: number
  method: string
}

export const transactions: Transaction[] = [
  { id: "T001", date: "11 Des 2026", description: "Pembayaran Pesanan #1024", type: "masuk", amount: 450_000, method: "Cash" },
  { id: "T002", date: "11 Des 2026", description: "Beli Tinta Solvent", type: "keluar", amount: 360_000, method: "Transfer" },
  { id: "T003", date: "10 Des 2026", description: "Pembayaran Pesanan #1021", type: "masuk", amount: 275_000, method: "E-Wallet" },
  { id: "T004", date: "10 Des 2026", description: "Gaji Karyawan", type: "keluar", amount: 1_200_000, method: "Transfer" },
  { id: "T005", date: "09 Des 2026", description: "Pembayaran Pesanan #1019", type: "masuk", amount: 890_000, method: "Cash" },
  { id: "T006", date: "09 Des 2026", description: "Listrik & Air", type: "keluar", amount: 320_000, method: "Transfer" },
]

export const pockets = [
  { label: "Pocket Personal", value: 2_500_000, tone: "personal" as const },
  { label: "Pocket Bisnis", value: 5_770_000, tone: "business" as const },
]

export type CatalogItem = {
  id: string
  name: string
  category: string
  unit: string
  price: number
}

export const catalog: CatalogItem[] = [
  { id: "P001", name: "Spanduk Flexi 280gr", category: "Cetak", unit: "m²", price: 25_000 },
  { id: "P002", name: "Banner Roll", category: "Cetak", unit: "m²", price: 22_000 },
  { id: "P003", name: "Stiker Vinyl", category: "Cetak", unit: "m²", price: 45_000 },
  { id: "P004", name: "Kaos Sablon", category: "Apparel", unit: "pcs", price: 65_000 },
  { id: "P005", name: "Mata Ayam", category: "Finishing", unit: "pcs", price: 5_000 },
  { id: "P006", name: "Laminasi Dingin", category: "Finishing", unit: "m²", price: 15_000 },
]

export const notifications = [
  { id: "N1", title: "Stok menipis", body: "Kertas Art 260gsm tersisa 4 rim.", time: "5 mnt lalu", tone: "warning" as const },
  { id: "N2", title: "Pesanan selesai", body: "Pesanan #1023 siap diambil.", time: "20 mnt lalu", tone: "success" as const },
  { id: "N3", title: "Pembayaran masuk", body: "Rp 450.000 dari Budi Santoso.", time: "1 jam lalu", tone: "info" as const },
]
