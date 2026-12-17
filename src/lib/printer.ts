export type PrinterInfo = {
  name: string
  displayName?: string
  description?: string
  status?: number
  isDefault?: boolean
}

export type ReceiptPrintPayload = {
  html: string
  deviceName: string
  widthMm: number
}

export type LimaputraApi = {
  listPrinters: () => Promise<PrinterInfo[]>
  printReceipt: (payload: ReceiptPrintPayload) => Promise<{ ok: boolean; error?: string }>
}

declare global {
  interface Window {
    limaputra?: LimaputraApi
    AndroidPrint?: { print: (html: string) => void }
  }
}

export {}
