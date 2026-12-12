import { pockets } from "@/lib/data"

const KEY = "ledger.pocket.personal"

function seedPersonal() {
  return pockets.find((p) => p.tone === "personal")?.value ?? 0
}

export function getPersonalPocket(): number {
  const raw = localStorage.getItem(KEY)
  const value = Number(raw)
  return raw !== null && !Number.isNaN(value) ? value : seedPersonal()
}

export function addPersonal(amount: number) {
  localStorage.setItem(KEY, String(Math.max(getPersonalPocket() + amount, 0)))
}
