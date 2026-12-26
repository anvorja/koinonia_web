import { useState } from "react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { DoneNotice } from "@/features/publishing/components/DoneNotice"
import type { ListedReport } from "@/features/safety/api/reports"
import { ReportReviewerOnly } from "@/features/safety/components/ReportReviewerOnly"
import { useReports } from "@/features/safety/hooks/useReports"
import {
  categoryLabels,
  outcomeLabels,
  statusLabels,
} from "@/features/safety/labels"
import { dayOf, formatDate } from "@/lib/dates"

export function ReportsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Denuncias"
        description="Lo que preocupa a la comunidad. Las urgentes van primero y después la más antigua."
      />
      <DoneNotice />
      <ReportReviewerOnly>
        <Reports />
      </ReportReviewerOnly>
    </div>
  )
}

function Reports() {
  const [closed, setClosed] = useState(false)
  const reports = useReports(closed)
  return (
    <div className="space-y-5">
      <div role="group" aria-label="Cuáles ver" className="flex gap-3">
        {[false, true].map((value) => (
          <Button
            key={String(value)}
            variant={closed === value ? "secondary" : "ghost"}
            aria-pressed={closed === value}
            onClick={() => setClosed(value)}
          >
            {value ? "Terminadas" : "Pendientes"}
          </Button>
        ))}
      </div>
      <QueryState
        query={reports}
        empty={
          closed
            ? "Todavía no hay denuncias terminadas."
            : "No hay denuncias pendientes."
        }
      >
        {(items) => (
          <ul className="divide-y rounded-2xl bg-card px-5">
            {items.map((report) => (
              <Item key={report.id} report={report} />
            ))}
          </ul>
        )}
      </QueryState>
      <p className="max-w-prose text-muted-foreground">
        No aparecen las denuncias sobre tu cuenta, las que enviaste tú ni las
        que alguien pidió no mostrarle a tu equipo. Abrir una deja registro.
      </p>
    </div>
  )
}

function Item({ report }: { report: ListedReport }) {
  return (
    <li>
      <Link
        to={`/administracion/denuncias/${report.id}`}
        className="group flex min-h-12 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-lg py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="min-w-0 space-y-1">
          <span className="block font-semibold break-words underline-offset-4 group-hover:underline">
            {report.urgent && !report.outcome && (
              <span className="text-destructive">Urgente. </span>
            )}
            {categoryLabels[report.category]}
          </span>
          <span className="block break-words text-muted-foreground">
            {report.outcome
              ? outcomeLabels[report.outcome]
              : report.responsible
                ? `${statusLabels[report.status]}, a cargo de ${report.responsible}`
                : "Nadie se ha hecho cargo"}
          </span>
        </span>
        <span className="text-muted-foreground">
          {formatDate(dayOf(report.createdAt))}
        </span>
      </Link>
    </li>
  )
}
