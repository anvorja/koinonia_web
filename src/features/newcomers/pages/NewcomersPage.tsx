import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import type { NewcomerCase } from "@/features/newcomers/api/newcomers"
import { NewcomerItem } from "@/features/newcomers/components/NewcomerItem"
import { RegisterForm } from "@/features/newcomers/components/RegisterForm"
import { useNewcomers } from "@/features/newcomers/hooks/useNewcomers"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"

const sections: {
  title: string
  empty?: string
  has: (person: NewcomerCase) => boolean
}[] = [
  { title: "Las acompañas tú", has: ({ mine }) => mine },
  {
    title: "Esperan a alguien",
    empty: "Nadie está esperando.",
    has: ({ waiting }) => waiting,
  },
  {
    title: "Las acompaña alguien más",
    has: ({ mine, waiting }) => !mine && !waiting,
  },
]

export function NewcomersPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Personas nuevas"
        description="Quienes nos visitan por primera vez o son nuevas en la congregación. Acompáñalas sin presionar: ellas eligen hasta dónde."
      />
      <RoleOnly
        allowed={account?.welcomesPeople}
        denied="Tu cuenta no acompaña a personas nuevas."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

function Desk() {
  const query = useNewcomers()
  const [registering, setRegistering] = useState(false)
  return (
    <div className="space-y-12">
      {registering ? (
        <RegisterForm onClose={() => setRegistering(false)} />
      ) : (
        <Button variant="go" onClick={() => setRegistering(true)}>
          Registrar a un visitante
        </Button>
      )}
      {sections.map(({ title, empty, has }) => {
        const people = query.data?.cases.filter(has)
        // The one that says how it goes is always there.
        if (!empty && !people?.length) return null
        return (
          <section key={title} className="space-y-4">
            <h2 className="text-xl font-semibold">{title}</h2>
            <QueryState query={{ ...query, data: people }} empty={empty ?? ""}>
              {(items) => (
                <ul className="max-w-3xl divide-y panel px-5">
                  {items.map((person) => (
                    <NewcomerItem
                      key={person.id}
                      person={person}
                      team={query.data?.team ?? []}
                    />
                  ))}
                </ul>
              )}
            </QueryState>
          </section>
        )
      })}
    </div>
  )
}
