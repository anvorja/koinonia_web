import { useState } from "react"
import { useNavigate } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { confirmImport, discardImport } from "@/features/records/api/imports"
import type { ImportRow, ImportView } from "@/features/records/api/imports"
import { ImportRowItem } from "@/features/records/components/ImportRowItem"
import { useImportChange } from "@/features/records/hooks/useImports"

/** What needs a decision goes first. */
const groups: { status: ImportRow["status"]; title: string; text: string }[] = [
  {
    status: "INVALID",
    title: "Con errores",
    text: "No se importarán. Corrige el archivo y vuelve a cargarlo cuando quieras.",
  },
  {
    status: "POSSIBLE_DUPLICATE",
    title: "Posibles repetidas",
    text: "Solo se registran las que marques.",
  },
  {
    status: "CHANGED",
    title: "Con cambios",
    text: "Ya tienen ficha. Solo se actualizan las que marques.",
  },
  { status: "NEW", title: "Nuevas", text: "Se registrarán." },
  {
    status: "UNCHANGED",
    title: "Sin cambios",
    text: "Ya están registradas con los mismos datos.",
  },
]

export function ImportReview({ view }: { view: ImportView }) {
  const { job, rows, review } = view
  const [approved, setApproved] = useState<number[]>([])
  const navigate = useNavigate()
  const confirm = useImportChange(confirmImport)
  const discard = useImportChange(discardImport)
  const count = (status: ImportRow["status"], only = false) =>
    rows.filter(
      (row) => row.status === status && (!only || approved.includes(row.number))
    ).length
  const created = count("NEW") + count("POSSIBLE_DUPLICATE", true)
  const updated = count("CHANGED", true)
  const busy = confirm.isPending || discard.isPending
  const plan = [
    created > 0 && `registrar ${created}`,
    updated > 0 && `actualizar ${updated}`,
  ].filter(Boolean)
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="space-y-10">
        {job.ignoredColumns.length > 0 && (
          <p className="max-w-prose rounded-2xl bg-secondary p-5">
            No usamos estas columnas: {job.ignoredColumns.join(", ")}. Las
            claves, los roles y los permisos solo se manejan dentro de Koinonía.
          </p>
        )}
        {groups
          .filter(({ status }) => count(status) > 0)
          .map(({ status, title, text }) => (
            <section key={status} className="space-y-3">
              <h2 className="text-xl font-semibold">
                {title} ({count(status)})
              </h2>
              <p className="text-muted-foreground">{text}</p>
              <ul className="divide-y rounded-2xl bg-card px-5">
                {rows
                  .filter((row) => row.status === status)
                  .map((row) => (
                    <ImportRowItem
                      key={row.number}
                      row={row}
                      approved={approved.includes(row.number)}
                      onApprove={(yes) =>
                        setApproved((all) =>
                          yes
                            ? [...all, row.number]
                            : all.filter((number) => number !== row.number)
                        )
                      }
                    />
                  ))}
              </ul>
            </section>
          ))}
      </div>
      <section className="space-y-4 rounded-2xl bg-card p-6 xl:sticky xl:top-9">
        <h2 className="text-xl font-semibold">
          {plan.length > 0
            ? `Vas a ${plan.join(" y ")}`
            : "No hay nada para guardar"}
        </h2>
        <p className="max-w-prose">
          Nadie recibe acceso ni aparece ante la comunidad por estar en este
          archivo.
        </p>
        <div className="flex flex-wrap gap-3">
          {plan.length > 0 && (
            <Button
              disabled={busy}
              onClick={() =>
                review &&
                confirm.mutate({ id: job.id, review, approvedRows: approved })
              }
            >
              {confirm.isPending ? "Guardando…" : "Confirmar importación"}
            </Button>
          )}
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              discard.mutate(job.id, {
                onSuccess: () => void navigate("/administracion/importar"),
              })
            }
          >
            Descartar archivo
          </Button>
        </div>
        <FormResult error={confirm.error ?? discard.error} />
      </section>
    </div>
  )
}
