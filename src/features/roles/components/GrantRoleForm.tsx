import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { Modal } from "@/components/Modal"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { grantRole } from "@/features/roles/api/roles"
import type { Person } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"
import { useScopes } from "@/features/scopes/hooks/useScopes"
import { today } from "@/lib/dates"
import { roleLabels } from "@/lib/roles"
import type { Role } from "@/lib/roles"
import { kindLedBy, scopeKinds } from "@/lib/scopes"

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
  const [chosen, setChosen] = useState("")
  const grant = useRoleChange(grantRole)
  const kind = kindLedBy(role)
  const scopes = useScopes({ enabled: kind !== undefined })
  const available = (scopes.data ?? []).filter(
    (scope) =>
      scope.kind === kind &&
      !person.roles.some((held) => held.scopeId === scope.id)
  )
  // The first one until the person chooses, or if the chosen one was closed.
  const scopeId = kind
    ? (available.find(({ id }) => id === chosen) ?? available[0])?.id
    : null

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (grant.isPending || scopeId === undefined) return
    grant.mutate(
      { personId: person.id, role, scopeId, lastDay: lastDay || null },
      { onSuccess: onClose }
    )
  }

  return (
    <Modal
      title={`Dar un rol a ${person.displayName ?? "esta persona"}`}
      onClose={onClose}
    >
      <form onSubmit={save} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor={`${id}-role`} className="block font-medium">
            Rol
          </label>
          <select
            id={`${id}-role`}
            autoFocus
            value={role}
            onChange={(event) => {
              setRole(event.target.value as Role)
              grant.reset()
            }}
            className={fieldClass}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {roleLabels[option]}
              </option>
            ))}
          </select>
        </div>
        {kind && available.length > 0 && (
          <div className="space-y-2">
            <label htmlFor={`${id}-scope`} className="block font-medium">
              {scopeKinds[kind].one}
            </label>
            <select
              id={`${id}-scope`}
              value={scopeId ?? ""}
              onChange={(event) => setChosen(event.target.value)}
              className={fieldClass}
            >
              {available.map((scope) => (
                <option key={scope.id} value={scope.id}>
                  {scope.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {kind && scopes.data && available.length === 0 && (
          <p>
            No hay {scopeKinds[kind].many.toLowerCase()} para darle.{" "}
            <Link to="/administracion/grupos" className="underline">
              Crear uno
            </Link>
          </p>
        )}
        {kind && scopes.error && (
          <p role="alert" className="text-destructive">
            {scopes.error.message}
          </p>
        )}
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
            className={fieldClass}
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
          <Button
            type="submit"
            disabled={grant.isPending || scopeId === undefined}
          >
            {grant.isPending ? "Guardando…" : "Dar este rol"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
