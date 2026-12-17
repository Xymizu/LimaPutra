export type OrderStatus = "Proses" | "Selesai" | "Menunggu" | "Menunggu Diambil" | "Batal"

export type OrderItem = {
  name: string
  qty: number
  price: number
  personal?: number
}

export type RecentOrder = {
  id: string
  customer: string
  customerId?: string
  service: string
  date: string
  deadline: string
  amount: number
  status: OrderStatus
  note?: string
  paid?: number
  paidAt?: string
  method?: string
  personalTotal?: number
  items?: OrderItem[]
}

export type CustomerRole = "umum" | "reseller"

export type Customer = {
  id: string
  name: string
  phone: string
  address: string
  member: boolean
  role: CustomerRole
  orders: number
  totalSpent: number
}

export type StockItem = {
  id: string
  name: string
  category: string
  unit: string
  qty: number
  minQty: number
  price: number
}

export type Transaction = {
  id: string
  date: string
  description: string
  type: "masuk" | "keluar"
  amount: number
  method: string
}

export type StockLink = {
  stockId: string
  perUnit: number
}

export type CatalogOption = {
  name: string
  price: number
  stockLinks: StockLink[]
}

export type CatalogCutType = "percent" | "nominal"

export type CatalogItem = {
  id: string
  name: string
  category: string
  unit: string
  price: number
  options: CatalogOption[]
  cutType: CatalogCutType
  cutValue: number
  image?: string
  stockLinks: StockLink[]
}
