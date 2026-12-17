import type { RecentOrder } from "@/lib/data"
import { deadlineLabel } from "@/lib/deadline"
import { formatRupiah } from "@/lib/format"
import { getPaid } from "@/lib/orders"
import { getSettings } from "@/lib/settings"

function esc(value?: string | number) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }
    return map[c]
  })
}

function buildReceiptHtml(order: RecentOrder, widthMm: number) {
  const paid = getPaid(order)
  const sisa = Math.max(order.amount - paid, 0)
  const isPaid = paid >= order.amount
  const { receipt } = getSettings()

  const details: [string, string][] = [
    ["No. Pesanan", `#${order.id}`],
    ["Pelanggan", order.customer],
    ["Tanggal", order.date],
    ["Deadline", deadlineLabel(order.deadline)],
  ]
  if (order.note && receipt.showNote) details.push(["Catatan", order.note])
  if (order.method && receipt.showMethod) details.push(["Metode", order.method])

  const rows = details
    .map(
      ([label, value]) =>
        `<div class="row"><span>${esc(label)}</span><span class="right">${esc(value)}</span></div>`
    )
    .join("")

  const itemRows =
    order.items && order.items.length > 0
      ? order.items
          .map(
            (item) =>
              `<div class="row"><span>${esc(item.name)} × ${esc(item.qty)}</span><span class="right">${esc(formatRupiah(item.qty * item.price))}</span></div>`
          )
          .join("")
      : `<div class="row"><span>Layanan</span><span class="right">${esc(order.service)}</span></div>`

  const itemsSum = (order.items ?? []).reduce((sum, item) => sum + item.qty * item.price, 0)
  const discount = itemsSum > order.amount ? itemsSum - order.amount : 0
  const stamp = receipt.stamp
    ? `<div class="sign"><img src="${esc(receipt.stamp)}" alt="" /></div>`
    : `<div class="sign">Tanda Tangan</div>`

  const body = `
    <div class="receipt">
      <div class="brand">LIMA PUTRA</div>
      <div class="sub">Struk Pembayaran</div>
      <div class="rule"></div>
      ${rows}
      <div class="rule"></div>
      ${itemRows}
      <div class="rule"></div>
      ${discount > 0 ? `<div class="row"><span>Diskon</span><span class="right">-${esc(formatRupiah(discount))}</span></div>` : ""}
      <div class="row"><span>Total</span><span class="right">${esc(formatRupiah(order.amount))}</span></div>
      <div class="row"><span>Dibayar</span><span class="right">${esc(formatRupiah(paid))}</span></div>
      <div class="row strong"><span>Sisa</span><span class="right">${esc(formatRupiah(sisa))}</span></div>
      <div class="status">${isPaid ? "LUNAS" : "BELUM LUNAS"}</div>
      ${receipt.showStamp ? stamp : ""}
      <div class="footer">${esc(receipt.footerText || "Terima kasih atas pesanan Anda.")}</div>
      <div class="printed">Dicetak ${esc(new Date().toLocaleString("id-ID"))}</div>
    </div>`

  const style = `
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; color: #000; }
    body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; }
    .receipt { width: ${Math.max(widthMm, 40)}mm; padding: 4mm; margin: 0 auto; font-size: 12px; line-height: 1.5; }
    .brand { text-align: center; font-size: 20px; font-weight: 800; letter-spacing: 2px; }
    .sub { text-align: center; font-size: 12px; margin-top: 2px; }
    .rule { border-top: 1px dashed #000; margin: 8px 0; }
    .row { display: flex; justify-content: space-between; gap: 12px; padding: 1px 0; }
    .right { text-align: right; font-weight: 600; word-break: break-word; }
    .strong { font-weight: 800; }
    .status { margin: 10px auto 0; width: fit-content; border: 1px solid #000; padding: 2px 12px; font-weight: 800; letter-spacing: 1px; }
    .sign { margin: 16px auto 0; max-width: 120px; min-height: 48px; border: 1px dashed #000; display: flex; align-items: flex-end; justify-content: center; font-size: 10px; padding: 4px; }
    .sign img { max-width: 100%; max-height: 48px; object-fit: contain; }
    .footer { text-align: center; margin-top: 14px; font-size: 11px; }
    .printed { text-align: center; margin-top: 4px; font-size: 10px; }
    @page { margin: 0; }
  `

  return `<!doctype html><html><head><meta charset="utf-8"><style>${style}</style></head><body>${body}</body></html>`
}

function printViaIframe(html: string) {
  const iframe = document.createElement("iframe")
  iframe.setAttribute("aria-hidden", "true")
  iframe.style.position = "fixed"
  iframe.style.right = "0"
  iframe.style.bottom = "0"
  iframe.style.width = "0"
  iframe.style.height = "0"
  iframe.style.border = "0"
  document.body.appendChild(iframe)

  const doc = iframe.contentWindow?.document
  if (!doc) {
    iframe.remove()
    return
  }
  doc.open()
  doc.write(html)
  doc.close()

  const cleanup = () => iframe.remove()
  window.addEventListener("afterprint", cleanup, { once: true })
  iframe.contentWindow?.focus()
  iframe.contentWindow?.print()
  cleanup()
}

export async function printReceipt(order: RecentOrder) {
  const { printer } = getSettings()
  const widthMm = printer?.widthMm ?? 80
  const html = buildReceiptHtml(order, widthMm)

  const api = window.limaputra
  if (api && printer?.deviceName) {
    const result = await api.printReceipt({
      html,
      deviceName: printer.deviceName,
      widthMm,
    })
    if (result.ok) return
    console.error("Cetak langsung gagal:", result.error)
  }

  if (window.AndroidPrint) {
    window.AndroidPrint.print(html)
    return
  }

  printViaIframe(html)
}
