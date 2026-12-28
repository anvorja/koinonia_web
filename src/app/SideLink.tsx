import type { LucideIcon } from "lucide-react"
import { Link } from "react-router"
import { SideMarks } from "@/app/SideMarks"

export function SideLink({
  to,
  label,
  Icon,
  narrow = false,
  current,
  locked = false,
  count = 0,
}: {
  to: string
  label: string
  /** Inside a group the name is enough. */
  Icon?: LucideIcon
  narrow?: boolean
  current: boolean
  locked?: boolean
  count?: number
}) {
  return (
    <Link
      to={to}
      title={narrow ? label : undefined}
      aria-current={current ? "page" : undefined}
      className={`side-link ${narrow ? "justify-center" : ""}`}
    >
      {Icon && <Icon aria-hidden className="size-4.5 shrink-0" />}
      <span className={narrow ? "sr-only" : "min-w-0 flex-1 leading-tight"}>
        {label}
      </span>
      <SideMarks {...{ narrow, locked, count }} />
    </Link>
  )
}
