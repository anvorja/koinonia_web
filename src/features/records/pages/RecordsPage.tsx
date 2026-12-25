import { cn } from "cn"
import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useSearchParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { membershipLabels } from "@/features/people/labels"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { useRecords } from "@/features/records/hooks/useRecords"

export function RecordsPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="Fichas"
        description="Las personas que la iglesia tiene registradas, usen o no la aplicación."
      />
      <OfficeOnly>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/administracion/fichas/nueva"
            className={cn(buttonVariants())}
          >
            Registrar una persona
          </Link>
          <Link
            to="/administracion/importar"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Importar desde Excel
          </Link>
        </div>
        <Records />
      </OfficeOnly>
    </div>
  )
}

/** The search is in the address, so coming back from a file keeps it. */
function Records() {
  const [params, setParams] = useSearchParams()
  const name = params.get("nombre") ?? ""
  const page = Math.max(0, Number(params.get("pagina") ?? 1) - 1 || 0)
  const [text, setText] = useState(name)
  const records = useRecords(name, page)
  const { data } = records
  const go = (next: string, to: number) =>
    setParams({
      ...(next && { nombre: next }),
      ...(to > 0 && { pagina: String(to + 1) }),
    })
  const search = (event: FormEvent) => {
    event.preventDefault()
    go(text.trim(), 0)
  }
  return (
    <section className="space-y-5">
      <form
        role="search"
        onSubmit={search}
        className="flex max-w-xl flex-wrap items-end gap-3"
      >
        <div className="min-w-0 flex-1 basis-60">
          <LabeledInput
            label="Buscar por nombre"
            type="search"
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>
        <Button type="submit" variant="outline">
          Buscar
        </Button>
      </form>
      {data && data.total > 0 && (
        <p role="status" className="text-muted-foreground">
          {data.total === 1 ? "1 persona" : `${data.total} personas`}
        </p>
      )}
      <QueryState
        query={{ ...records, data: data?.items }}
        empty={
          name
            ? "Nadie tiene ese nombre en las fichas."
            : "Todavía no hay fichas. Registra a una persona o importa un archivo."
        }
      >
        {(items) => (
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/administracion/fichas/${item.id}`}
                  className="group flex min-h-12 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-lg py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="font-semibold break-words underline-offset-4 group-hover:underline">
                    {item.legalName}
                  </span>
                  <span className="text-muted-foreground">
                    {[
                      membershipLabels[item.membership],
                      item.campus && `sede ${item.campus}`,
                      item.hasAccount ? "con cuenta" : "sin cuenta",
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      {data && data.total > data.pageSize && (
        <nav aria-label="Páginas" className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            disabled={page === 0}
            onClick={() => go(name, page - 1)}
          >
            Anterior
          </Button>
          <span>
            Página {page + 1} de {Math.ceil(data.total / data.pageSize)}
          </span>
          <Button
            variant="outline"
            disabled={(page + 1) * data.pageSize >= data.total}
            onClick={() => go(name, page + 1)}
          >
            Siguiente
          </Button>
        </nav>
      )}
    </section>
  )
}
