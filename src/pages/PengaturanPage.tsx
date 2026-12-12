import { useState } from "react"
import { Moon, Sun } from "lucide-react"

import { PageHeader } from "@/components/layout/PageHeader"
import { PageToolbar } from "@/components/shared/PageToolbar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  applyTheme,
  getSettings,
  initials,
  saveSettings,
  type Settings,
  type ThemeMode,
} from "@/lib/settings"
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
  }

  function setTheme(theme: ThemeMode) {
    update({ theme })
  }

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader title="Pengaturan" subtitle="Profil admin, tampilan & struk" />

      <PageToolbar title="Pengaturan" subtitle="Profil admin, tampilan & struk">
        <span className="text-xs text-muted-foreground">Perubahan tersimpan otomatis</span>
      </PageToolbar>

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
    </div>
  )
}
