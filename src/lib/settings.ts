export type ThemeMode = "light" | "dark"

export type ReceiptSettings = {
  footerText: string
  showStamp: boolean
  showMethod: boolean
  showNote: boolean
}

export type Settings = {
  adminName: string
  theme: ThemeMode
  receipt: ReceiptSettings
}

const KEY = "ledger.settings"

const defaults: Settings = {
  adminName: "Budi Santoso",
  theme: "light",
  receipt: {
    footerText: "Terima kasih atas pesanan Anda.",
    showStamp: true,
    showMethod: true,
    showNote: true,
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
    }
  } catch {
    return defaults
  }
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(KEY, JSON.stringify(settings))
}

export function applyTheme(theme: ThemeMode) {
  document.documentElement.classList.toggle("dark", theme === "dark")
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "A"
}
