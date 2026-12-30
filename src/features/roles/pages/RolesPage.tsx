import { useId, useState } from "react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { fieldClass } from "@/components/ui/field"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { PersonRoles } from "@/features/roles/components/PersonRoles"
import { SuperAdminAudience } from "@/features/roles/components/SuperAdminAudience"
import { usePeople } from "@/features/roles/hooks/usePeople"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"
import type { Role } from "@/lib/roles"

export function RolesPage() {
  const { account } = useAuth()
  const grantable = account?.grantableRoles ?? []
  return (
    <div className="space-y-10">
      <PageHeader
        title="Personas y roles"
        description={
          grantable.length > 0
            ? "Elige quién sirve en cada responsabilidad. Los cambios aplican de inmediato."
            : undefined
        }
      />
      {grantable.length > 0 ? (
        <>
          <PeopleWithRoles grantable={grantable} />
          {isTechnical(account) && <SuperAdminAudience />}
        </>
      ) : account?.secondFactorNeeded ? (
        <SecondFactorNotice />
      ) : (
        <p className="max-w-prose">
          Tu cuenta no puede asignar roles. Si crees que debería, habla con la
          iglesia.
        </p>
      )}
    </div>
  )
}

function PeopleWithRoles({ grantable }: { grantable: Role[] }) {
  const id = useId()
  const { account } = useAuth()
  const [text, setText] = useState("")
  const { query, searching } = usePeople(text)
  return (
    <>
      <div className="max-w-md space-y-2">
        <label htmlFor={id} className="block font-medium">
          Buscar a una persona
        </label>
        <input
          id={id}
          type="search"
          value={text}
          maxLength={60}
          autoComplete="off"
          enterKeyHint="search"
          aria-describedby={`${id}-help`}
          onChange={(event) => setText(event.target.value)}
          className={fieldClass}
        />
        <p id={`${id}-help`} className="text-muted-foreground">
          Escribe su nombre o el código que aparece en su perfil. Dos personas
          pueden llamarse igual: confirma el código antes de hacer un cambio.
          {account?.verifiesPeople && (
            <>
              {" "}
              También puedes darle el rol desde su{" "}
              <Link to="/administracion/fichas" className="underline">
                ficha
              </Link>
              .
            </>
          )}
        </p>
      </div>
      <section className="space-y-4" aria-busy={query.isPlaceholderData}>
        <h2 className="text-xl font-semibold">
          {searching ? "Resultados" : "Personas con roles"}
        </h2>
        <QueryState
          query={query}
          empty={
            searching
              ? "No encontramos a nadie con ese nombre o código."
              : "Todavía nadie tiene roles."
          }
        >
          {(people) => (
            <ul className="divide-y panel px-5">
              {people.map((person) => (
                <PersonRoles
                  key={person.id}
                  person={person}
                  grantable={grantable}
                />
              ))}
            </ul>
          )}
        </QueryState>
      </section>
    </>
  )
}
