const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

function pad(n: number) {
  return String(n).padStart(2, "0")
}

export function isoToday() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Terima ISO maupun label lama ("Hari ini"/"Besok"/"12 Des 2026").
export function resolveDeadline(value: string): string {
  const text = (value ?? "").trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text
  const lower = text.toLowerCase()
  if (lower === "hari ini") return isoToday()
  if (lower === "besok") return addDays(isoToday(), 1)
  const match = text.match(/(\d+)\s+(\w+)\s+(\d{4})/)
  if (match) {
    const month = MONTHS.findIndex((m) => m.toLowerCase() === match[2].slice(0, 3).toLowerCase())
    if (month >= 0) return `${match[3]}-${pad(month + 1)}-${pad(Number(match[1]))}`
  }
  return ""
}

export function deadlineLabel(value: string): string {
  const iso = resolveDeadline(value)
  if (!iso) return value?.trim() || "-"
  const today = isoToday()
  if (iso === today) return "Hari ini"
  if (iso === addDays(today, 1)) return "Besok"
  return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function deadlineStatus(value: string): "today" | "tomorrow" | "other" {
  const iso = resolveDeadline(value)
  if (iso && iso === isoToday()) return "today"
  if (iso && iso === addDays(isoToday(), 1)) return "tomorrow"
  return "other"
}

export function deadlineTs(value: string) {
  const iso = resolveDeadline(value)
  return iso ? new Date(`${iso}T00:00:00`).getTime() : Number.MAX_SAFE_INTEGER
}
