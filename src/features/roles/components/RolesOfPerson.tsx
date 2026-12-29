import { useState } from "react"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import type { Person } from "@/features/roles/api/roles"
import { AssignedRole } from "@/features/roles/components/AssignedRole"
import { GrantRoleForm } from "@/features/roles/components/GrantRoleForm"
import { usePersonByCode } from "@/features/roles/hooks/usePeople"
import { useAuth } from "@/hooks/useAuth"
import { roleLabels, rolesToOffer } from "@/lib/roles"
import type { Role } from "@/lib/roles"

/** What someone does in the church, from their own file: nothing to look for in another page. */
export function RolesOfPerson({ code }: { code: string }) {
  const { account } = useAuth()
  const grantable = account?.grantableRoles ?? []
  const { data: person, error, refetch } = usePersonByCode(code)
  if (grantable.length === 0) return null
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Roles</h2>
      {person ? (
        <Roles person={person} grantable={grantable} />
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : person === null ? (
        <p>No encontramos su cuenta.</p>
      ) : (
        <p role="status">Cargando…</p>
      )}
    </section>
  )
}

function Roles({ person, grantable }: { person: Person; grantable: Role[] }) {
  const [adding, setAdding] = useState(false)
  const locked = person.self || person.superAdmin
  const options =
    locked || person.suspended || person.closed
      ? []
      : rolesToOffer(grantable, person)
  return (
    <>
      {person.roles.length > 0 ? (
        <ul className="divide-y panel px-5 py-1">
          {person.roles.map((assignment) => (
            <AssignedRole
              key={assignment.id}
              person={person}
              assignment={assignment}
              removable={!locked && grantable.includes(assignment.role)}
            />
          ))}
        </ul>
      ) : (
        !person.superAdmin && <p>Todavía no tiene ningún rol.</p>
      )}
      <Why person={person} />
      {options.length > 0 && (
        <Button onClick={() => setAdding(true)}>Dar un rol</Button>
      )}
      {adding && options.length > 0 && (
        <GrantRoleForm
          person={person}
          options={options}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  )
}

/** Without a reason, a missing button looks like a mistake. */
function Why({ person }: { person: Person }) {
  const reason = person.superAdmin
    ? `${roleLabels.SUPER_ADMIN}. Su acceso se define en el servidor y no se puede cambiar desde aquí.`
    : person.self
      ? "Nadie cambia sus propios roles: lo debe hacer otra persona."
      : person.closed
        ? "Su cuenta está borrada. Se puede deshacer en «Personas y roles», mientras haya tiempo."
        : person.suspended
          ? "Su cuenta está suspendida. Reactívala para darle un rol."
          : person.verification !== "VERIFIED"
            ? "Su cuenta no está verificada. Verifícala para darle un rol de la iglesia."
            : null
  return reason && <p className="max-w-prose text-muted-foreground">{reason}</p>
}
