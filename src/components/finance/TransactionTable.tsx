import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { transactions, type Transaction } from "@/lib/data"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export function TransactionTable({ items = transactions }: { items?: Transaction[] }) {
  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold">Transaksi</h2>
        <span className="text-xs text-muted-foreground">
          {items.length} transaksi terakhir
        </span>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/60 hover:bg-muted/60">
            <TableHead>Tanggal</TableHead>
            <TableHead>Keterangan</TableHead>
            <TableHead>Metode</TableHead>
            <TableHead>Tipe</TableHead>
            <TableHead className="text-right">Jumlah</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="text-muted-foreground">{t.date}</TableCell>
              <TableCell className="max-w-[220px] truncate font-medium">{t.description}</TableCell>
              <TableCell className="text-muted-foreground">{t.method}</TableCell>
              <TableCell>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-medium",
                    t.type === "masuk"
                      ? "bg-success-soft text-success"
                      : "bg-destructive/10 text-destructive"
                  )}
                >
                  {t.type === "masuk" ? "Masuk" : "Keluar"}
                </span>
              </TableCell>
              <TableCell
                className={cn(
                  "text-right font-semibold",
                  t.type === "masuk" ? "text-success" : "text-destructive"
                )}
              >
                {t.type === "masuk" ? "+" : "-"}
                {formatRupiah(t.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
