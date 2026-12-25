import { LockKeyhole } from "lucide-react"
import { Link } from "react-router"
import { useOffice } from "@/features/office/hooks/useOffice"

/** The sections as a list, where a phone has no side bar. */
export function OfficeLinks() {
  const { locked, sections } = useOffice()
  return (
    <ul className="divide-y rounded-2xl bg-card px-5">
      {sections.map(({ to, label, hint, Icon }) => (
        <li key={to}>
          <Link
            to={to}
            className="flex min-h-16 items-center gap-4 rounded-lg py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Icon aria-hidden className="size-5 text-secondary-foreground" />
            <span className="flex-1">
              <span className="block font-semibold">{label}</span>
              <span className="block text-muted-foreground">{hint}</span>
            </span>
            {locked && (
              <>
                <LockKeyhole aria-hidden className="size-5" />
                <span className="sr-only">, falta confirmar tu identidad</span>
              </>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
