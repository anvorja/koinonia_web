import { useRef, useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { uploadPeople } from "@/features/records/api/imports"
import type { ImportJob } from "@/features/records/api/imports"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import {
  useImportChange,
  useImports,
} from "@/features/records/hooks/useImports"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

export function ImportsPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="Importar desde Excel"
        description="Para registrar a muchas personas por primera vez. Antes de guardar verás qué va a pasar con cada una."
      />
      <OfficeOnly>
        <Upload />
        <Latest />
      </OfficeOnly>
    </div>
  )
}

function Upload() {
  const [file, setFile] = useState<File | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const upload = useImportChange(uploadPeople)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!file) return input.current?.focus()
    if (!upload.isPending)
      upload.mutate(file, {
        onSuccess: ({ id }) => void navigate(`/administracion/importar/${id}`),
      })
  }
  return (
    <form onSubmit={submit} className="max-w-xl space-y-5">
      <div className="space-y-2">
        <label htmlFor="people-file" className="block font-medium">
          Archivo de Excel
        </label>
        <input
          ref={input}
          id="people-file"
          type="file"
          accept=".xlsx"
          aria-describedby="people-file-help"
          className="block w-full rounded-xl border border-input bg-card p-3 text-base outline-none file:mr-4 file:h-10 file:rounded-full file:border-0 file:bg-secondary file:px-4 file:font-semibold file:text-secondary-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null)
            upload.reset()
          }}
        />
        <p id="people-file-help" className="text-muted-foreground">
          Un libro .xlsx de máximo 500 personas y 1 MB. Necesita las columnas
          id_origen, nombres, apellidos y estado_membresia.
        </p>
      </div>
      <Button type="submit" disabled={!file || upload.isPending}>
        {upload.isPending ? "Leyendo el archivo…" : "Revisar el archivo"}
      </Button>
      <FormResult error={upload.error} />
    </form>
  )
}

const summary = ({ status, totals }: ImportJob) =>
  status === "PENDING"
    ? "Falta revisarla"
    : totals
      ? `${totals.created} nuevas, ${totals.updated} actualizadas`
      : "Descartada"

function Latest() {
  const imports = useImports()
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Últimas importaciones</h2>
      <QueryState query={imports} empty="Todavía no hay importaciones.">
        {(jobs) => (
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {jobs.map((job) => (
              <li key={job.id}>
                <Link
                  to={`/administracion/importar/${job.id}`}
                  className="group flex min-h-12 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-lg py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="min-w-0">
                    <span className="font-semibold break-words underline-offset-4 group-hover:underline">
                      {job.fileName}
                    </span>
                    <span className="block text-muted-foreground">
                      {formatDate(dayOf(job.createdAt))},{" "}
                      {formatTime(job.createdAt)}
                    </span>
                  </span>
                  <span>{summary(job)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </section>
  )
}
