import { QueryState } from "@/components/QueryState"
import type { DoneExport } from "@/features/exports/api/exports"
import { useExports } from "@/features/exports/hooks/useExports"
import { fieldLabels } from "@/features/exports/labels"
import { membershipLabels } from "@/features/people/labels"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

const people = (count: number) =>
  count === 1 ? "1 persona" : `${count} personas`

const content = ({ memberships, fields }: DoneExport) =>
  [
    memberships.map((each) => membershipLabels[each]).join(", "),
    ["Nombre", ...fields.map((each) => fieldLabels[each])].join(", "),
  ].join(". ")

export function DoneExports() {
  const exports = useExports()
  return (
    <QueryState query={exports} empty="Nadie ha exportado fichas.">
      {(items) => (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {items.map((item) => (
            <li key={item.id} className="space-y-1 py-4">
              <p className="font-semibold break-words">{item.reason}</p>
              <p>
                {people(item.people)}
                {item.leftOut > 0 &&
                  `. ${people(item.leftOut)} sin incluir por ser menores o no tener fecha de nacimiento`}
              </p>
              <p className="text-muted-foreground">{content(item)}</p>
              <p className="text-muted-foreground">
                {item.by ?? "Una cuenta que ya no existe"},{" "}
                {formatDate(dayOf(item.exportedAt))},{" "}
                {formatTime(item.exportedAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </QueryState>
  )
}
