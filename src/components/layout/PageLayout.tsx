import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function PageLayout({
  header,
  children,
  fill = false,
}: {
  header: ReactNode
  children: ReactNode
  fill?: boolean
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden">
      <div className="flex shrink-0 flex-col">{header}</div>
      <div
        className={cn(
          "order-last mt-5 flex flex-col gap-5 pb-2 lg:mt-6 lg:min-h-0 lg:flex-1 lg:gap-6",
          fill ? "lg:overflow-hidden" : "lg:overflow-y-auto"
        )}
      >
        {children}
      </div>
    </div>
  )
}
