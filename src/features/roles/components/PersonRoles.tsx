import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { Person } from "@/features/roles/api/roles"
import { AssignedRole } from "@/features/roles/components/AssignedRole"
import { GrantRoleForm } from "@/features/roles/components/GrantRoleForm"
import { roleLabels, rolesToOffer } from "@/lib/roles"
import type { Role } from "@/lib/roles"

export function PersonRoles({
  person,
  grantable,
}: {
  person: Person
  grantable: Role[]
}) {
  const [adding, setAdding] = useState(false)
  const locked = person.self || person.superAdmin
  const options = locked ? [] : rolesToOffer(grantable, person)
  const name = person.displayName ?? "Sin nombre"

  return (
    <li className="space-y-3 py-5">
      <div>
        <h3 className="text-lg font-semibold break-words">
          {name}
          {person.self && (
            <span className="font-normal text-muted-foreground"> (tú)</span>
          )}
        </h3>
        <p className="text-muted-foreground">
          Código {person.code}
          {person.verification !== "VERIFIED" && ", sin verificar"}
        </p>
      </div>
      {person.superAdmin && (
        <p className="max-w-prose">
          {roleLabels.SUPER_ADMIN}. Su acceso se define en el servidor y no se
          puede cambiar desde aquí.
        </p>
      )}
      {person.roles.length > 0 && (
        <ul>
          {person.roles.map((assignment) => (
            <AssignedRole
              key={assignment.id}
              person={person}
              assignment={assignment}
              removable={!locked && grantable.includes(assignment.role)}
            />
          ))}
        </ul>
      )}
      {adding && options.length > 0 ? (
        <GrantRoleForm
          person={person}
          options={options}
          onClose={() => setAdding(false)}
        />
      ) : (
        options.length > 0 && (
          <Button
            variant="outline"
            aria-label={`Dar un rol a ${name}`}
            onClick={() => setAdding(true)}
          >
            Dar un rol
          </Button>
        )
      )}
    </li>
  )
}
