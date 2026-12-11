import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatRupiah } from "@/lib/format"

export function CalculatorDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (item: { name: string; qty: number; price: number }) => void
}) {
  const [length, setLength] = useState("")
  const [width, setWidth] = useState("")
  const [price, setPrice] = useState("")

  const area = (Number(length) || 0) * (Number(width) || 0)
  const total = area * (Number(price) || 0)

  function reset() {
    setLength("")
    setWidth("")
    setPrice("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Kalkulator m²</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="calc-l">Panjang (m)</Label>
              <Input
                id="calc-l"
                type="number"
                min={0}
                step="0.1"
                value={length}
                onChange={(e) => setLength(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="calc-w">Lebar (m)</Label>
              <Input
                id="calc-w"
                type="number"
                min={0}
                step="0.1"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="calc-price">Harga per m²</Label>
            <Input
              id="calc-price"
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <div className="rounded-xl bg-muted p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Luas</span>
              <span className="font-medium">{area.toFixed(2)} m²</span>
            </div>
            <div className="mt-1 flex justify-between text-base">
              <span className="font-medium">Total</span>
              <span className="font-bold">{formatRupiah(total)}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={reset}>
            Reset
          </Button>
          <Button
            disabled={total <= 0}
            onClick={() => {
              onAdd({ name: "Spanduk Custom", qty: 1, price: total })
              reset()
              onOpenChange(false)
            }}
          >
            Tambah ke Invoice
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
