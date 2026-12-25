import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { grantRole } from "@/features/roles/api/roles"
import type { Person } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"
import { today } from "@/lib/dates"
import { roleLabels } from "@/lib/roles"
import type { Role } from "@/lib/roles"

const field =
  "h-12 w-full rounded-xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function GrantRoleForm({
  person,
  options,
  onClose,
}: {
  person: Person
  options: Role[]
  onClose: () => void
}) {
  const id = useId()
  const [role, setRole] = useState(options[0])
  const [lastDay, setLastDay] = useState("")
  const grant = useRoleChange(grantRole)

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (grant.isPending) return
    grant.mutate(
      { personId: person.id, role, lastDay: lastDay || null },
      { onSuccess: onClose }
    )
  }

  return (
    <form onSubmit={save} className="max-w-md space-y-4 pt-2">
      <div className="space-y-2">
        <label htmlFor={`${id}-role`} className="block font-medium">
          Rol
        </label>
        <select
          id={`${id}-role`}
          autoFocus
          value={role}
          onChange={(event) => setRole(event.target.value as Role)}
          className={field}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {roleLabels[option]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${id}-day`} className="block font-medium">
          Último día (opcional)
        </label>
        <input
          id={`${id}-day`}
          type="date"
          min={today()}
          value={lastDay}
          aria-describedby={`${id}-help`}
          onChange={(event) => setLastDay(event.target.value)}
          className={field}
        />
        <p id={`${id}-help`} className="text-muted-foreground">
          Déjalo vacío si no tiene fecha de cierre.
        </p>
      </div>
      {grant.error && (
        <p role="alert" className="text-destructive">
          {grant.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={grant.isPending}>
          {grant.isPending ? "Guardando…" : "Dar este rol"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
