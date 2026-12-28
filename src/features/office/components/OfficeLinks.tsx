import { LockKeyhole } from "lucide-react"
import { Link } from "react-router"
import { useOffice } from "@/features/office/hooks/useOffice"
import { inGroups } from "@/features/office/sections"
import type { OfficeSection } from "@/features/office/sections"

/** The sections as lists, where a phone has no side bar. */
export function OfficeLinks() {
  const { locked, sections } = useOffice()
  const entries = inGroups(sections)
  const loose = entries.filter((entry) => "to" in entry)
  return (
    <div className="space-y-6">
      {loose.length > 0 && <Links sections={loose} locked={locked} />}
      {entries.map(
        (entry) =>
          "sections" in entry && (
            <section key={entry.label} className="space-y-2">
              <h3 className="font-semibold">{entry.label}</h3>
              <Links sections={entry.sections} locked={locked} />
            </section>
          )
      )}
    </div>
  )
}

function Links({
  sections,
  locked,
}: {
  sections: OfficeSection[]
  locked: boolean
}) {
  return (
    <ul className="divide-y panel px-5">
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
