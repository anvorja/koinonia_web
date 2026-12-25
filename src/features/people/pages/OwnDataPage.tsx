import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { AskAboutDataForm } from "@/features/people/components/AskAboutDataForm"
import { OwnRecord } from "@/features/people/components/OwnRecord"
import { WrittenData } from "@/features/people/components/WrittenData"
import { useOwnData } from "@/features/people/hooks/usePeopleData"
import { requestLabels, requestStates } from "@/features/people/labels"
import { ConsentChoice } from "@/features/privacy/components/ConsentChoice"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { usePrivacy } from "@/features/privacy/hooks/usePrivacy"
import { dayOf, formatDate } from "@/lib/dates"

export function OwnDataPage() {
  const own = useOwnData()
  const privacy = usePrivacy()
  const error = own.error ?? privacy.error
  if (error) {
    return (
      <ErrorNotice
        error={error}
        onRetry={() => void Promise.all([own.refetch(), privacy.refetch()])}
      />
    )
  }
  if (!own.data || !privacy.data) return <p role="status">Cargando…</p>
  const { personal, official, requests } = own.data
  const keeping = privacy.data.choices.find(
    ({ purpose }) => purpose === "PERSONAL_DATA"
  )
  return (
    <div className="space-y-12">
      <PageHeader
        title="Tus datos"
        description="Todo lo que la iglesia tiene de ti en la aplicación."
      />
      <section className="space-y-4 lg:rounded-2xl lg:bg-card lg:p-8">
        <h2 className="text-xl font-semibold">Lo que lleva la iglesia</h2>
        {official ? (
          <OwnRecord record={official} />
        ) : (
          <p>La iglesia todavía no ha registrado datos oficiales tuyos.</p>
        )}
      </section>
      <div className="grid items-start gap-12 xl:grid-cols-2 xl:gap-x-16">
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Lo que escribes tú</h2>
          {keeping?.status === "GIVEN" ? (
            <WrittenData saved={personal} />
          ) : (
            <>
              <p className="max-w-prose">
                Es opcional. Para guardar tu teléfono, tu barrio o una
                presentación, primero danos permiso.
              </p>
              {keeping && (
                <ul className="max-w-2xl rounded-2xl bg-card px-5">
                  <ConsentChoice privacy={privacy.data} choice={keeping} />
                </ul>
              )}
              <PolicyLink>Leer la política de datos</PolicyLink>
            </>
          )}
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Pedir un cambio</h2>
          <p className="max-w-prose text-muted-foreground">
            Los demás datos oficiales los cambia la iglesia. Te responderá aquí.
          </p>
          <AskAboutDataForm />
          {requests.length > 0 && (
            <ul className="max-w-2xl divide-y rounded-2xl bg-card px-5">
              {requests.map((request) => (
                <li key={request.id} className="space-y-1 py-4">
                  <p className="font-medium">
                    {requestLabels[request.kind]}:{" "}
                    {requestStates[request.status]}
                  </p>
                  <p className="break-words">{request.message}</p>
                  {request.answer && (
                    <p className="break-words">Respuesta: {request.answer}</p>
                  )}
                  <p className="text-muted-foreground">
                    Enviada el {formatDate(dayOf(request.createdAt))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
