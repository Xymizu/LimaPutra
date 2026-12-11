import { Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/layout/AppShell"
import { DashboardPage } from "@/pages/DashboardPage"
import { InputPesananPage } from "@/pages/InputPesananPage"
import { KatalogPage } from "@/pages/KatalogPage"
import { KeuanganPage } from "@/pages/KeuanganPage"
import { PageStub } from "@/pages/PageStub"
import { PelangganPage } from "@/pages/PelangganPage"
import { PesananPage } from "@/pages/PesananPage"
import { StokPage } from "@/pages/StokPage"

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="pesanan" element={<PesananPage />} />
        <Route path="keuangan" element={<KeuanganPage />} />
        <Route path="pelanggan" element={<PelangganPage />} />
        <Route path="stok" element={<StokPage />} />
        <Route path="input-pesanan" element={<InputPesananPage />} />
        <Route path="katalog" element={<KatalogPage />} />
        <Route path="*" element={<PageStub title="Halaman tidak ditemukan" />} />
      </Route>
    </Routes>
  )
}

export default App
