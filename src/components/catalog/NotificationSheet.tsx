import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { notifications } from "@/lib/data"
import { cn } from "@/lib/utils"

export function NotificationSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>Notifikasi</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-2 px-4">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="rounded-xl border border-border bg-card p-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "size-2 rounded-full",
                    n.tone === "warning"
                      ? "bg-warning"
                      : n.tone === "success"
                        ? "bg-success"
                        : "bg-info"
                  )}
                />
                <p className="text-sm font-medium">{n.title}</p>
                <span className="ml-auto text-xs text-muted-foreground">
                  {n.time}
                </span>
              </div>
              <p className="mt-1 pl-4 text-xs text-muted-foreground">{n.body}</p>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
