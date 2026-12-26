import { useRef, useState } from "react"
import type { FormEvent } from "react"
import { useNavigate } from "react-router"
import { Block } from "@/components/Block"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { uploadPeople } from "@/features/records/api/imports"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { RecentImports } from "@/features/records/components/RecentImports"
import { useImportChange } from "@/features/records/hooks/useImports"

export function ImportsPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="Importar desde Excel"
        description="Para registrar a muchas personas por primera vez. Antes de guardar verás qué va a pasar con cada una."
      />
      <OfficeOnly>
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <Upload />
          <Block title="Últimas importaciones">
            <RecentImports />
          </Block>
        </div>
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
    <form
      onSubmit={submit}
      className="space-y-5 lg:rounded-2xl lg:bg-card lg:p-8"
    >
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
          id_origen, nombres, apellidos y estado_membresia. La columna direccion
          es opcional y solo sirve para las visitas.
        </p>
      </div>
      <Button type="submit" disabled={!file || upload.isPending}>
        {upload.isPending ? "Leyendo el archivo…" : "Revisar el archivo"}
      </Button>
      <FormResult error={upload.error} />
    </form>
  )
}
