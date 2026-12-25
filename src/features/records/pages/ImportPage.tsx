import { CircleCheck } from "lucide-react"
import { cn } from "cn"
import { Link, useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import type { ImportView } from "@/features/records/api/imports"
import { GiveAccess } from "@/features/records/components/GiveAccess"
import { ImportReview } from "@/features/records/components/ImportReview"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { useImport } from "@/features/records/hooks/useImports"

/** As many as the server attends in one request. */
const MAX_ACCESSES = 50

export function ImportPage() {
  return (
    <OfficeOnly>
      <Import />
    </OfficeOnly>
  )
}

function Import() {
  const { id = "" } = useParams()
  const { data: view, error, refetch } = useImport(id)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!view) return <p role="status">Cargando…</p>
  const pending = view.job.status === "PENDING"
  return (
    <div className="space-y-10">
      <PageHeader
        title={pending ? "Revisar el archivo" : "Resultado de la importación"}
        description={
          pending
            ? `${view.job.fileName}. Todavía no se ha guardado nada.`
            : view.job.fileName
        }
      />
      {pending ? (
        // A new comparison starts without approvals.
        <ImportReview key={view.review} view={view} />
      ) : (
        <Result view={view} />
      )}
    </div>
  )
}

function Result({ view: { job, results } }: { view: ImportView }) {
  if (!job.totals) return <p>El archivo se descartó y no cambió nada.</p>
  const { created, updated, skipped, rejected } = job.totals
  const newRecords = results.flatMap(({ outcome, recordId }) =>
    outcome === "CREATED" && recordId ? [recordId] : []
  )
  const problems = results.filter(({ outcome }) => outcome === "REJECTED")
  return (
    <>
      <section className="space-y-3">
        <p
          role="status"
          className="flex items-center gap-2 text-lg font-semibold text-primary"
        >
          <CircleCheck aria-hidden className="size-6" />
          Importación terminada
        </p>
        <p className="max-w-prose">
          {created} registradas, {updated} actualizadas, {skipped} sin cambios y{" "}
          {rejected} con errores.
        </p>
        <Link
          to="/administracion/fichas"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Ver las fichas
        </Link>
      </section>
      {newRecords.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Dar acceso a Koinonía</h2>
          {newRecords.length <= MAX_ACCESSES ? (
            <>
              <p className="max-w-prose">
                Cada persona recibe una clave temporal distinta y la cambia al
                ingresar. Después revisa sus datos.
              </p>
              <GiveAccess
                recordIds={newRecords}
                label="Dar acceso a las nuevas"
                message="Las claves se muestran una sola vez. Ten a la mano cómo entregarlas en privado. Quien ya eligió su clave no cambia, y a los demás se les crea una nueva."
              />
            </>
          ) : (
            <p className="max-w-prose">
              Son más de {MAX_ACCESSES} personas. Da el acceso desde la ficha de
              cada una cuando puedas entregarle su clave.
            </p>
          )}
        </section>
      )}
      {problems.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Filas con errores</h2>
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {problems.map((row) => (
              <li key={row.number} className="py-4">
                <p className="font-semibold">Fila {row.number}</p>
                {row.problems.map((problem) => (
                  <p key={problem}>{problem}</p>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
