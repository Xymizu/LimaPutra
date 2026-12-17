import { enqueueSettings } from "@/lib/outbox"

export type ThemeMode = "light" | "dark"
export type AccentTheme = "blue" | "violet" | "emerald" | "teal" | "orange" | "rose"
export type ReceiptSettings = {
  footerText: string
  showStamp: boolean
  showMethod: boolean
  showNote: boolean
  stamp?: string
}

export type PrinterSettings = {
  deviceName: string
  widthMm: 58 | 80
}

export const accentThemes: { value: AccentTheme; label: string; swatch: string }[] = [
  { value: "blue", label: "Biru", swatch: "#3b82f6" },
  { value: "violet", label: "Ungu", swatch: "#8b5cf6" },
  { value: "emerald", label: "Hijau", swatch: "#10b981" },
  { value: "teal", label: "Toska", swatch: "#14b8a6" },
  { value: "orange", label: "Jingga", swatch: "#f97316" },
  { value: "rose", label: "Merah", swatch: "#f43f5e" },
]

export type Settings = {
  adminName: string
  theme: ThemeMode
  accent: AccentTheme
  receipt: ReceiptSettings
  printer: PrinterSettings
}

const KEY = "ledger.settings"

const defaults: Settings = {
  adminName: "Admin",
  theme: "light",
  accent: "blue",
  receipt: {
    footerText: "Terima kasih atas pesanan Anda.",
    showStamp: true,
    showMethod: true,
    showNote: true,
  },
  printer: {
    deviceName: "",
    widthMm: 80,
  },
}

export function getSettings(): Settings {
  const raw = localStorage.getItem(KEY)
  if (!raw) return defaults
  try {
    const saved = JSON.parse(raw) as Partial<Settings>
    return {
      ...defaults,
      ...saved,
      receipt: { ...defaults.receipt, ...saved.receipt },
      printer: { ...defaults.printer, ...saved.printer },
    }
  } catch {
    return defaults
  }
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(KEY, JSON.stringify(settings))
  enqueueSettings(settings as unknown as Record<string, unknown>)
}

export function applyTheme(theme: ThemeMode) {
  document.documentElement.classList.toggle("dark", theme === "dark")
}

export function applyAccent(accent: AccentTheme) {
  document.documentElement.dataset.accent = accent
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "A"
}
