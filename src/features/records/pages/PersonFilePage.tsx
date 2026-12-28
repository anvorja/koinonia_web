import { Link, useParams } from "react-router"
import { AccountCode } from "@/components/AccountCode"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import type { PersonFile } from "@/features/people/api/people"
import { EditableFacts } from "@/features/people/components/EditableFacts"
import { Facts } from "@/features/people/components/Facts"
import { useOfficeChange } from "@/features/people/hooks/usePeopleData"
import { recordRows } from "@/features/people/labels"
import { saveRecord } from "@/features/records/api/records"
import type { FileRef } from "@/features/records/api/records"
import { GiveAccess } from "@/features/records/components/GiveAccess"
import { RecordForm } from "@/features/records/components/RecordForm"
import { usePersonFile } from "@/features/records/hooks/useRecords"
import { RolesOfPerson } from "@/features/roles/components/RolesOfPerson"
import { OpenVisit } from "@/features/visits/components/OpenVisit"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

/** @param by what the id of the address is */
export function PersonFilePage({ by }: { by: "account" | "record" }) {
  const { id = "" } = useParams()
  return (
    <FileOf
      key={id}
      file={by === "account" ? { accountId: id } : { recordId: id }}
    />
  )
}

function FileOf({ file: ref }: { file: FileRef }) {
  const { account } = useAuth()
  const { data: file, error, refetch } = usePersonFile(ref)
  if (account?.secondFactorNeeded) return <SecondFactorNotice />
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!file) return <FileLoading />
  const name =
    ("recordId" in ref ? file.official?.legalName : file.displayName) ??
    file.official?.legalName ??
    "Sin nombre"
  return (
    <div className="space-y-8">
      <PageHeader
        title={name}
        description={
          <>
            <span className="block">
              {file.code ? (
                <>
                  Código <AccountCode code={file.code} />
                </>
              ) : (
                "Todavía no tiene cuenta."
              )}
            </span>
            Queda registro de quién consulta esta ficha.
          </>
        }
      />
      <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-10">
          <Official file={file} fileRef={ref} />
          {file.history.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Historial</h2>
              <ul className="divide-y rounded-2xl bg-card px-5">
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
                        <Facts rows={recordRows(change.result)} />
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="space-y-10">
          {file.code && <RolesOfPerson code={file.code} />}
          {file.recordId && !file.self && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Acceso a Koinonía</h2>
              {file.code ? (
                <GiveAccess
                  recordIds={[file.recordId]}
                  label="Dar otra clave temporal"
                  message="Solo sirve si la persona todavía no ha elegido su propia clave. La anterior dejará de funcionar."
                />
              ) : (
                <GiveAccess
                  recordIds={[file.recordId]}
                  label="Dar acceso"
                  message="Crearemos su cuenta ya verificada, con una clave temporal que solo verás una vez."
                />
              )}
            </section>
          )}
          {file.recordId && <OpenVisit recordId={file.recordId} />}
          <Contact contact={file.contact} />
        </div>
      </div>
    </div>
  )
}

function Official({ file, fileRef }: { file: PersonFile; fileRef: FileRef }) {
  const save = useOfficeChange(saveRecord)
  const rows = file.official ? recordRows(file.official) : []
  return (
    <section className="space-y-4 lg:rounded-2xl lg:bg-card lg:p-8">
      <h2 className="text-xl font-semibold">Datos oficiales</h2>
      {file.declared && !file.self && "accountId" in fileRef && (
        <p className="max-w-prose">
          Pidió que la iglesia verifique su cuenta.{" "}
          <Link
            to={`/administracion/verificaciones/${fileRef.accountId}`}
            className="font-semibold text-secondary-foreground underline underline-offset-4"
          >
            Revisar lo que declaró
          </Link>
          .
        </p>
      )}
      {file.self ? (
        <>
          <Facts rows={rows} />
          <p className="max-w-prose text-muted-foreground">
            Es tu propia ficha: la debe cambiar otra persona.
          </p>
        </>
      ) : (
        <EditableFacts
          rows={rows}
          empty="Todavía no hay datos registrados."
          editLabel={file.official ? "Editar" : "Registrar"}
          form={(close) => (
            <RecordForm
              record={file.official}
              suggested={
                file.declared ?? { birthDate: file.contact?.birthDate }
              }
              pending={save.isPending}
              error={save.error}
              onEdit={save.reset}
              onSubmit={(draft) =>
                save.mutate(
                  { file: fileRef, draft },
                  { onSuccess: () => close(true) }
                )
              }
              onCancel={() => {
                save.reset()
                close(false)
              }}
            />
          )}
        />
      )}
    </section>
  )
}

function Contact({ contact }: { contact: PersonFile["contact"] }) {
  const facts = contact
    ? [
        ["Teléfono", contact.phone],
        ["Barrio", contact.neighborhood],
        ["Dirección", contact.address],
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
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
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

function FileLoading() {
  return (
    <div role="status" className="space-y-8">
      <span className="sr-only">Cargando</span>
      <div className="h-9 w-72 max-w-full rounded-md bg-muted motion-safe:animate-pulse" />
      <div className="h-80 rounded-2xl bg-muted motion-safe:animate-pulse" />
    </div>
  )
}
