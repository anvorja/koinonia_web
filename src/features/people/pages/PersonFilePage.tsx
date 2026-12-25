import { useState } from "react"
import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import type { PersonFile } from "@/features/people/api/people"
import { RecordFacts } from "@/features/people/components/RecordFacts"
import { RecordForm } from "@/features/people/components/RecordForm"
import { usePersonFile } from "@/features/people/hooks/usePeopleData"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

export function PersonFilePage() {
  const { id = "" } = useParams()
  const { account } = useAuth()
  const { data: file, error, refetch } = usePersonFile(id)
  if (account?.secondFactorNeeded) return <SecondFactorNotice />
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!file) return <p role="status">Cargando…</p>
  return (
    <div className="space-y-12">
      <PageHeader
        title={file.displayName ?? "Sin nombre"}
        description={`Código ${file.code}. Queda registro de quién consulta esta ficha.`}
      />
      <Official key={id} accountId={id} file={file} />
      <Contact contact={file.contact} />
      {file.history.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Historial</h2>
          <ul className="max-w-2xl divide-y rounded-2xl bg-card px-5">
            {file.history.map((change) => (
              <li key={change.result.version}>
                <details className="py-3">
                  <summary className="min-h-12 cursor-pointer rounded-lg py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <span className="font-medium break-words">
                      {change.note}
                    </span>
                    <span className="text-muted-foreground">
                      , {formatDate(dayOf(change.changedAt))}
                    </span>
                  </summary>
                  <div className="py-3">
                    <RecordFacts record={change.result} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Official({
  accountId,
  file,
}: {
  accountId: string
  file: PersonFile
}) {
  const [editing, setEditing] = useState(false)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Datos oficiales</h2>
      {editing ? (
        <RecordForm
          accountId={accountId}
          record={file.official}
          onClose={() => setEditing(false)}
        />
      ) : (
        <>
          {file.official ? (
            <RecordFacts record={file.official} />
          ) : (
            <p>Todavía no hay datos registrados.</p>
          )}
          {file.self ? (
            <p className="max-w-prose text-muted-foreground">
              Es tu propia ficha: la debe cambiar otra persona.
            </p>
          ) : (
            <Button variant="outline" onClick={() => setEditing(true)}>
              {file.official ? "Editar" : "Registrar"}
            </Button>
          )}
        </>
      )}
    </section>
  )
}

function Contact({ contact }: { contact: PersonFile["contact"] }) {
  const facts = contact
    ? [
        ["Teléfono", contact.phone],
        ["Barrio", contact.neighborhood],
        [
          "Fecha de nacimiento",
          contact.birthDate && formatDate(contact.birthDate),
        ],
      ].filter((row): row is [string, string] => Boolean(row[1]))
    : []
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Lo que escribió la persona</h2>
      {facts.length > 0 && contact ? (
        <>
          <p className="max-w-prose font-medium">
            {contact.mayContact
              ? "Autoriza que la iglesia la contacte."
              : "No ha autorizado que la iglesia la contacte."}
          </p>
          <dl className="grid max-w-2xl gap-x-8 gap-y-4 sm:grid-cols-2">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="max-w-prose text-muted-foreground">
            Nadie ha verificado estos datos.
          </p>
        </>
      ) : (
        <p>No ha compartido datos con la iglesia.</p>
      )}
    </section>
  )
}
