import { Link } from "react-router-dom"

export function SectionHeader({
  title,
  action,
  to,
}: {
  title: string
  action?: string
  to?: string
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-base font-semibold">{title}</h2>
      {action && to && (
        <Link to={to} className="text-sm font-medium text-primary hover:underline">
          {action}
        </Link>
      )}
    </div>
  )
}
