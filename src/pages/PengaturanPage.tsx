import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

import { PageHeader } from "@/components/layout/PageHeader"
import { PageLayout } from "@/components/layout/PageLayout"
import { PageTopBar } from "@/components/layout/PageTopBar"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { pendingCount } from "@/lib/outbox"
import type { PrinterInfo } from "@/lib/printer"
import {
  accentThemes,
  applyAccent,
  applyTheme,
  getSettings,
  initials,
  saveSettings,
  type AccentTheme,
  type Settings,
  type ThemeMode,
} from "@/lib/settings"
import { syncNow, useSyncState } from "@/lib/sync"
import { cn } from "@/lib/utils"

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-lg border border-border p-3 text-left transition-colors hover:bg-muted/50"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {description && (
          <span className="block text-xs text-muted-foreground">{description}</span>
        )}
      </span>
      <span
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-input"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-4" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  )
}

function SyncPanel() {
  const { status, error, lastSyncedAt } = useSyncState()
  const pending = pendingCount()
  const labels = {
    disabled: "Tidak aktif (env belum diisi)",
    offline: "Offline",
    syncing: "Menyinkronkan...",
    error: "Sync gagal",
    synced: "Tersinkron",
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-medium">
          {labels[status]}
          {pending > 0 && ` · ${pending} perubahan menunggu`}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {error
            ? error
            : lastSyncedAt
              ? `Terakhir sync ${new Date(lastSyncedAt).toLocaleString("id-ID")}`
              : "Belum pernah sync"}
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        onClick={() => void syncNow()}
        disabled={status === "syncing" || status === "disabled"}
      >
        Sync sekarang
      </Button>
    </div>
  )
}

function PrinterPanel({
  settings,
  onChange,
}: {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}) {
  const api = window.limaputra
  const [printers, setPrinters] = useState<PrinterInfo[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!api) return
    setLoading(true)
    api
      .listPrinters()
      .then((list) => setPrinters(list))
      .catch(() => setPrinters([]))
      .finally(() => setLoading(false))
  }, [api])

  if (!api) {
    return (
      <p className="text-sm text-muted-foreground">
        Cetak langsung (USB) tersedia di aplikasi desktop. Di browser, struk dicetak lewat
        dialog print.
      </p>
    )
  }

  return (
    <>
      <div className="space-y-1.5">
        <Label>Printer Struk</Label>
        <Select
          value={settings.printer.deviceName || "dialog"}
          onValueChange={(v) =>
            onChange({
              printer: { ...settings.printer, deviceName: v === "dialog" ? "" : v },
            })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Pilih printer" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dialog">Dialog print (default)</SelectItem>
            {printers.map((p) => (
              <SelectItem key={p.name} value={p.name}>
                {p.displayName || p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {loading && <p className="text-xs text-muted-foreground">Memuat printer...</p>}
        {!loading && printers.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Tidak ada printer terdeteksi. Pastikan driver printer terpasang.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>Lebar Kertas</Label>
        <div className="grid grid-cols-2 gap-2">
          {([58, 80] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => onChange({ printer: { ...settings.printer, widthMm: w } })}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                settings.printer.widthMm === w
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border text-muted-foreground hover:bg-muted"
              )}
            >
              {w} mm
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

export function PengaturanPage() {
  const [settings, setSettings] = useState<Settings>(getSettings)

  function update(patch: Partial<Settings>) {
    const next: Settings = {
      ...settings,
      ...patch,
      receipt: { ...settings.receipt, ...patch.receipt },
    }
    setSettings(next)
    saveSettings(next)
    if (patch.theme) applyTheme(next.theme)
    if (patch.accent) applyAccent(next.accent)
  }

  function setTheme(theme: ThemeMode) {
    update({ theme })
  }

  function setAccent(accent: AccentTheme) {
    update({ accent })
  }

  return (
    <PageLayout
      header={
        <>
          <PageTopBar className="lg:hidden">
            <PageHeader title="Pengaturan" subtitle="Profil admin, tampilan & struk" />
          </PageTopBar>

          <PageToolbar title="Pengaturan" subtitle="Profil admin, tampilan & struk">
            <span className="text-xs text-muted-foreground">Perubahan tersimpan otomatis</span>
          </PageToolbar>
        </>
      }
    >

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Section title="Profil Admin" description="Nama yang tampil di sidebar dan struk.">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
              {initials(settings.adminName)}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <Label htmlFor="admin-name">Nama Admin</Label>
              <Input
                id="admin-name"
                value={settings.adminName}
                onChange={(e) => update({ adminName: e.target.value })}
                placeholder="Nama admin"
              />
            </div>
          </div>
        </Section>

        <Section title="Tampilan" description="Pilih tema terang atau gelap.">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["light", "Terang", Sun],
                ["dark", "Gelap", Moon],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition-colors",
                  settings.theme === value
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border text-muted-foreground hover:bg-muted"
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Tema Warna" description="Warna aksen tombol, menu aktif, dan grafik.">
          <div className="grid grid-cols-3 gap-2">
            {accentThemes.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setAccent(option.value)}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors",
                  settings.accent === option.value
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border text-muted-foreground hover:bg-muted"
                )}
              >
                <span
                  className="size-4 shrink-0 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: option.swatch }}
                />
                <span className="truncate">{option.label}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section
          title="Sinkronisasi"
          description="Cadangkan data dan sinkron antar perangkat lewat Supabase."
        >
          <SyncPanel />
        </Section>

        <Section
          title="Printer"
          description="Pilih printer thermal dan lebar kertas untuk cetak langsung."
        >
          <PrinterPanel settings={settings} onChange={update} />
        </Section>

        <Section
          title="Aturan Struk"
          description="Atur apa saja yang dicetak di struk pembayaran."
        >
          <div className="space-y-1.5">
            <Label htmlFor="footer-text">Teks Bawah Struk</Label>
            <Textarea
              id="footer-text"
              value={settings.receipt.footerText}
              onChange={(e) =>
                update({ receipt: { ...settings.receipt, footerText: e.target.value } })
              }
              placeholder="Terima kasih atas pesanan Anda."
            />
          </div>

          <div className="space-y-2">
            <Toggle
              label="Ruang Stempel"
              description="Tampilkan kotak untuk gambar stempel / tanda tangan."
              checked={settings.receipt.showStamp}
              onChange={(showStamp) =>
                update({ receipt: { ...settings.receipt, showStamp } })
              }
            />
            <Toggle
              label="Metode Pembayaran"
              description="Tampilkan metode bayar di struk."
              checked={settings.receipt.showMethod}
              onChange={(showMethod) =>
                update({ receipt: { ...settings.receipt, showMethod } })
              }
            />
            <Toggle
              label="Catatan Pesanan"
              description="Tampilkan catatan pesanan di struk bila ada."
              checked={settings.receipt.showNote}
              onChange={(showNote) =>
                update({ receipt: { ...settings.receipt, showNote } })
              }
            />
          </div>
        </Section>
      </div>
    </PageLayout>
  )
}
