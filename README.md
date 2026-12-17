# LimaPutra

Aplikasi kasir & manajemen pesanan percetakan. Berjalan di browser (Vite + React) atau sebagai aplikasi desktop (Electron) dengan cetak struk thermal langsung.

## Menjalankan

```bash
npm install
cp .env.example .env.local   # isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
npm run dev                  # browser
npm run electron             # desktop (butuh `npm run build` dulu)
```

Tanpa env Supabase, aplikasi tetap jalan dengan data lokal (localStorage) dan sinkronisasi nonaktif.

## Supabase (opsional, untuk sinkron antar perangkat)

1. Buat project Supabase.
2. Jalankan seluruh isi `supabase/schema.sql` di SQL Editor.
3. Salin URL dan anon key ke `.env.local`.

Catatan: RLS di schema membuka akses anon penuh dan anon key tertanam di aplikasi. Cocok untuk perangkat sendiri/demo; tambahkan auth sebelum dipakai publik.

## Build

```bash
npm run build   # typecheck + build web
npm run exe     # installer portable Windows (electron-builder)
```

## Struktur

- `src/pages` — halaman per menu (dashboard, kasir, pesanan, antrean, keuangan, pelanggan, stok, katalog, pengaturan)
- `src/lib` — penyimpanan data (localStorage), sinkronisasi Supabase, cetak struk, helper
- `electron/` — main process + preload (printer & cetak struk)
