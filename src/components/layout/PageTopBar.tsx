import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function PageTopBar({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 max-lg:sticky max-lg:top-0 max-lg:z-30 max-lg:border-b max-lg:border-border max-lg:bg-muted max-lg:pb-3",
        className
      )}
    >
      {children}
    </div>
  )
}
