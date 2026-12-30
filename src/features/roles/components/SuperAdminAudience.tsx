import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import type { Audience } from "@/features/roles/api/roles"
import {
  useAudience,
  useAudienceChange,
} from "@/features/roles/hooks/useAudience"
import { roleLabels, roleList } from "@/lib/roles"
import type { Role } from "@/lib/roles"

/** Nobody else sees the accounts of others, so nobody else could be told. */
const eligible: Role[] = [
  "CHURCH_ADMIN",
  "PASTOR",
  "SECRETARY",
  "TECHNICAL_ADMIN",
]

export function SuperAdminAudience() {
  const query = useAudience()
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">
        Quién sabe que eres el superadministrador
      </h2>
      <p className="max-w-prose">
        Para los demás tu cuenta no existe: no te encuentran aunque busquen tu
        nombre o tu código.
      </p>
      {query.data ? (
        <AudienceForm audience={query.data} />
      ) : query.error ? (
        <ErrorNotice error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <p role="status">Cargando…</p>
      )}
    </section>
  )
}

const toggle = <T,>(list: T[], item: T, on: boolean) =>
  on ? [...list, item] : list.filter((each) => each !== item)

function AudienceForm({ audience }: { audience: Audience }) {
  const [roles, setRoles] = useState(audience.roles)
  const [people, setPeople] = useState(
    audience.people.filter(({ chosen }) => chosen).map(({ id }) => id)
  )
  const save = useAudienceChange()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!save.isPending) save.mutate({ roles, people })
  }
  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
        <fieldset>
          <legend className="mb-2 font-medium">Todos los que son</legend>
          {eligible.map((role) => (
            <Check
              key={role}
              label={roleLabels[role]}
              checked={roles.includes(role)}
              onChange={(on) => {
                setRoles(toggle(roles, role, on))
                save.reset()
              }}
            />
          ))}
        </fieldset>
        {audience.people.length > 0 && (
          <fieldset>
            <legend className="mb-2 font-medium">Estas personas</legend>
            {audience.people.map((person) => (
              <Check
                key={person.id}
                label={person.displayName ?? "Sin nombre"}
                help={`${roleList(person.roles)}. Código ${person.code}`}
                checked={people.includes(person.id)}
                onChange={(on) => {
                  setPeople(toggle(people, person.id, on))
                  save.reset()
                }}
              />
            ))}
          </fieldset>
        )}
      </div>
      {roles.length + people.length === 0 && (
        <p className="max-w-prose font-medium">
          Nadie sabrá quién eres. Es mejor que al menos una persona sepa a quién
          acudir.
        </p>
      )}
      <FormResult
        error={save.error}
        done={save.isSuccess && "Quedó guardado."}
      />
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  )
}
