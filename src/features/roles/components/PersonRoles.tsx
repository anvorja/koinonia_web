import { useState } from "react"
import { cn } from "cn"
import { ChevronDown } from "lucide-react"
import { Link } from "react-router"
import { AccountCode } from "@/components/AccountCode"
import { Button, buttonVariants } from "@/components/ui/button"
import { relationOf } from "@/features/people/labels"
import type { Person } from "@/features/roles/api/roles"
import { AssignedRole } from "@/features/roles/components/AssignedRole"
import { GrantRoleForm } from "@/features/roles/components/GrantRoleForm"
import { PersonAuthenticator } from "@/features/roles/components/PersonAuthenticator"
import { PersonClosure } from "@/features/roles/components/PersonClosure"
import { PersonSuspension } from "@/features/roles/components/PersonSuspension"
import { PersonVerification } from "@/features/roles/components/PersonVerification"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"
import { roleLabels, rolesToOffer } from "@/lib/roles"
import type { Role } from "@/lib/roles"

const suspensionEnd = (lastDay: string | null) =>
  lastDay ? ` hasta el ${formatDate(lastDay)}` : ""

export function PersonRoles({
  person,
  grantable,
}: {
  person: Person
  grantable: Role[]
}) {
  const [adding, setAdding] = useState(false)
  const [more, setMore] = useState(false)
  const { account } = useAuth()
  const locked = person.self || person.superAdmin
  const options =
    locked || person.suspended || person.closed
      ? []
      : rolesToOffer(grantable, person)
  // Both changes stop the roles of the person, so they need power over them.
  const hasAuthority =
    !locked && person.roles.every(({ role }) => grantable.includes(role))
  // What takes something away waits behind one more step; what is missing does not.
  const usual =
    person.verification === "VERIFIED" &&
    !person.suspended &&
    !person.closed &&
    Boolean(
      account?.verifiesPeople ||
      account?.suspendsPeople ||
      account?.closesAccounts
    )
  const name = person.displayName ?? "Sin nombre"

  return (
    <li className="space-y-3 py-5 lg:grid lg:grid-cols-[14rem_minmax(0,1.3fr)_minmax(0,1.9fr)] lg:items-start lg:space-y-0 lg:gap-x-6">
      <div>
        <h3 className="text-lg font-semibold break-words">
          {name}
          {person.self && (
            <span className="font-normal text-muted-foreground"> (tú)</span>
          )}
        </h3>
        <p className="text-muted-foreground">
          Código <AccountCode code={person.code} />
          {person.verification !== "VERIFIED" && " Sin verificar"}
        </p>
        {account?.verifiesPeople && !person.superAdmin && (
          <p>
            {person.relation
              ? relationOf(person.relation)
              : "Relación por confirmar"}
          </p>
        )}
      </div>
      <div className="space-y-3">
        {person.suspended && (
          <p className="max-w-prose break-words">
            <span className="font-medium">Cuenta suspendida</span>
            {person.suspension &&
              ` desde el ${formatDate(dayOf(person.suspension.since))}${suspensionEnd(person.suspension.lastDay)}. Motivo: ${person.suspension.reason}`}
          </p>
        )}
        {person.closed && (
          <p className="max-w-prose break-words">
            <span className="font-medium">Cuenta borrada</span>
            {person.closure &&
              ` el ${formatDate(dayOf(person.closure.since))}. Se puede deshacer hasta el ${formatDate(person.closure.lastDay)}. Motivo: ${person.closure.reason}`}
          </p>
        )}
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
      </div>
      <div className="flex flex-wrap items-start gap-3 lg:justify-end">
        {options.length > 0 && (
          <Button
            variant="outline"
            aria-label={`Dar un rol a ${name}`}
            onClick={() => setAdding(true)}
          >
            Dar un rol
          </Button>
        )}
        {adding && options.length > 0 && (
          <GrantRoleForm
            person={person}
            options={options}
            onClose={() => setAdding(false)}
          />
        )}
        {account?.verifiesPeople && (
          <Link
            to={`/administracion/personas/${person.id}`}
            aria-label={`Ver la ficha de ${name}`}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Ver ficha
          </Link>
        )}
        {hasAuthority && usual && (
          <Button
            variant="ghost"
            aria-expanded={more}
            aria-label={`Más opciones de ${name}`}
            onClick={() => setMore(!more)}
          >
            Más opciones
            <ChevronDown
              aria-hidden
              className={cn("transition-transform", more && "rotate-180")}
            />
          </Button>
        )}
        {hasAuthority && (more || !usual) && (
          <div className="flex w-full flex-wrap gap-3 lg:justify-end">
            {account?.verifiesPeople && !person.suspended && !person.closed && (
              <PersonVerification person={person} />
            )}
            {account?.suspendsPeople && !person.closed && (
              <PersonSuspension person={person} />
            )}
            {account?.closesAccounts && !person.closed && (
              <PersonAuthenticator person={person} />
            )}
            {account?.closesAccounts && <PersonClosure person={person} />}
          </div>
        )}
      </div>
    </li>
  )
}
