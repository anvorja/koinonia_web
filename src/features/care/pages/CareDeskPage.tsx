import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { reviewIncident } from "@/features/care/api/care"
import type { CareCase, Incident } from "@/features/care/api/care"
import { CaseItem } from "@/features/care/components/CaseItem"
import { FormActions } from "@/features/care/components/FormActions"
import {
  useCareChange,
  useCareDesk,
  useIncidents,
} from "@/features/care/hooks/useCare"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

const sections: {
  title: string
  empty?: string
  has: (care: CareCase) => boolean
}[] = [
  {
    title: "Esperan a alguien",
    empty: "Nadie está esperando.",
    has: ({ status }) => status === "WAITING",
  },
  { title: "Los llevas tú", has: ({ mine }) => mine },
  {
    title: "Los lleva alguien más",
    has: ({ mine, status }) => !mine && status === "ACTIVE",
  },
]

export function CareDeskPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Acompañamiento en casa"
        description="Personas que necesitan compañía o ayuda en su casa. No escribas diagnósticos ni compartas estos casos."
      />
      <RoleOnly
        allowed={account?.caresAtHome}
        denied="Solo los pastores y el equipo de protección ven estos casos."
      >
        <div className="space-y-12">
          <Incidents />
          <Cases />
        </div>
      </RoleOnly>
    </div>
  )
}

function Cases() {
  const query = useCareDesk()
  return sections.map(({ title, empty, has }) => {
    const cases = query.data?.cases.filter(has)
    // The one that says how it goes is always there.
    if (!empty && !cases?.length) return null
    return (
      <section key={title} className="space-y-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <QueryState query={{ ...query, data: cases }} empty={empty ?? ""}>
          {(items) => (
            <ul className="max-w-3xl divide-y panel px-5">
              {items.map(
                (care) =>
                  query.data && (
                    <CaseItem key={care.id} care={care} desk={query.data} />
                  )
              )}
            </ul>
          )}
        </QueryState>
      </section>
    )
  })
}

/** Most days there is none, and then nothing is said. */
function Incidents() {
  const query = useIncidents()
  const [all, setAll] = useState(false)
  const waiting = query.data?.filter(({ reviewedAt }) => !reviewedAt) ?? []
  if (query.data?.length === 0) return null
  const shown = all ? query.data : waiting
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Algo salió mal</h2>
      <QueryState
        query={{ ...query, data: query.data && shown }}
        empty="Todo lo que contaron ya está revisado."
      >
        {(items) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {items.map((incident) => (
              <IncidentItem key={incident.id} incident={incident} />
            ))}
          </ul>
        )}
      </QueryState>
      {query.data && query.data.length > waiting.length && (
        <Button variant="outline" onClick={() => setAll(!all)}>
          {all ? "Ver solo lo pendiente" : "Ver también lo revisado"}
        </Button>
      )}
    </section>
  )
}

function IncidentItem({ incident }: { incident: Incident }) {
  const [outcome, setOutcome] = useState("")
  const review = useCareChange(reviewIncident)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!review.isPending) review.mutate({ id: incident.id, outcome })
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          En la casa de {incident.person ?? "una persona sin nombre"}
        </h3>
        {incident.about && (
          <p className="font-medium">Sobre {incident.about}</p>
        )}
        <p className="max-w-prose break-words whitespace-pre-line">
          «{incident.text}»
        </p>
        <p className="text-muted-foreground">
          Lo contó {incident.reporter ?? "alguien sin nombre"} el{" "}
          {formatDate(dayOf(incident.createdAt))}
        </p>
      </div>
      {incident.reviewedAt ? (
        <p className="max-w-prose break-words whitespace-pre-line">
          <span className="font-medium">
            {incident.reviewer ?? "Alguien del equipo"} lo revisó el{" "}
            {formatDate(dayOf(incident.reviewedAt))}:
          </span>{" "}
          {incident.outcome}
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
          <LabeledTextarea
            label="Qué se hizo"
            rows={3}
            maxLength={1000}
            help={
              incident.about
                ? `Mientras no lo cierres, ${incident.about} no puede ir a ninguna casa.`
                : undefined
            }
            value={outcome}
            onChange={(event) => {
              setOutcome(event.target.value)
              review.reset()
            }}
          />
          <FormResult error={review.error} />
          <FormActions
            label={review.isPending ? "Guardando…" : "Guardar y cerrar"}
            disabled={review.isPending || !outcome.trim()}
          />
        </form>
      )}
    </li>
  )
}
