import { useId } from "react"
import type { ReactNode } from "react"
import { baptismLabels, membershipLabels } from "@/features/people/labels"
import type { ImportField, ImportRow } from "@/features/records/api/imports"
import { formatDate } from "@/lib/dates"

const fields: Record<ImportField, string> = {
  LEGAL_NAME: "Nombre completo",
  BIRTH_DATE: "Fecha de nacimiento",
  MEMBERSHIP: "Relación con la iglesia",
  ATTENDING_SINCE: "Asiste desde",
  MEMBER_SINCE: "Miembro desde",
  BAPTISM: "Bautismo",
  BAPTIZED_ON: "Fecha de bautismo",
  EMAIL: "Correo",
  NEIGHBORHOOD: "Barrio",
  OCCUPATION: "Ocupación",
  CAMPUS: "Sede",
}

function shown(value: string | null) {
  if (value === null) return "vacío"
  if (/^\d{4}-\d\d-\d\d$/.test(value)) return formatDate(value)
  return (
    { ...membershipLabels, ...baptismLabels }[
      value as keyof typeof membershipLabels
    ] ?? value
  )
}

export function ImportRowItem({
  row,
  approved,
  onApprove,
}: {
  row: ImportRow
  approved: boolean
  onApprove: (approved: boolean) => void
}) {
  const doubtful =
    row.status === "CHANGED" || row.status === "POSSIBLE_DUPLICATE"
  return (
    <li className="space-y-2 gap-x-8 py-4 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:space-y-0">
      <div>
        <p className="font-semibold break-words">
          {row.name || "Sin nombre"}
          <span className="font-normal text-muted-foreground">
            {" "}
            (fila {row.number}
            {row.sourceCode && `, ${row.sourceCode}`})
          </span>
        </p>
        {row.birthDate && row.status !== "UNCHANGED" && (
          <p className="text-muted-foreground">
            Nació el {formatDate(row.birthDate)}
          </p>
        )}
      </div>
      <div className="space-y-2">
        {row.problems.map((problem) => (
          <p key={problem} className="text-destructive">
            {problem}
          </p>
        ))}
        {row.differences.map(({ field, before, after }) => (
          <p key={field} className="break-words">
            {fields[field]}: de {shown(before)} a{" "}
            <strong className="font-semibold">{shown(after)}</strong>
          </p>
        ))}
        {row.matches.map((match) => (
          <p key={match.recordId ?? match.row} className="break-words">
            Se parece a {match.name}
            {match.row ? `, en la fila ${match.row}.` : ", que ya tiene ficha."}
          </p>
        ))}
        {doubtful && (
          <Approval checked={approved} onChange={onApprove}>
            {row.status === "CHANGED"
              ? "Actualizar la ficha con estos datos"
              : "Es otra persona, registrarla"}
          </Approval>
        )}
      </div>
    </li>
  )
}

function Approval({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
}) {
  const id = useId()
  return (
    <div className="flex min-h-12 items-center gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-6 shrink-0 accent-primary"
      />
      <label htmlFor={id} className="cursor-pointer py-3 font-medium">
        {children}
      </label>
    </div>
  )
}
