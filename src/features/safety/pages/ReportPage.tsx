import { useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import type { Report } from "@/features/safety/api/reports"
import { AttendReport } from "@/features/safety/components/AttendReport"
import { ReportReviewerOnly } from "@/features/safety/components/ReportReviewerOnly"
import { useReport } from "@/features/safety/hooks/useReports"
import {
  avoidLabels,
  categoryLabels,
  outcomeLabels,
  statusLabels,
  stepLabels,
} from "@/features/safety/labels"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

export function ReportPage() {
  const { id = "" } = useParams()
  return (
    <div className="space-y-8">
      <PageHeader title="Denuncia" />
      <ReportReviewerOnly>
        <Found key={id} id={id} />
      </ReportReviewerOnly>
    </div>
  )
}

function Found({ id }: { id: string }) {
  const report = useReport(id)
  if (report.data) return <Content report={report.data} />
  if (report.error) {
    return (
      <ErrorNotice error={report.error} onRetry={() => void report.refetch()} />
    )
  }
  return <p role="status">Cargando…</p>
}

function Content({ report }: { report: Report }) {
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_26rem] xl:gap-x-16">
      <div className="space-y-10">
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">
            {report.urgent && report.status !== "CLOSED" && (
              <span className="text-destructive">Urgente. </span>
            )}
            {categoryLabels[report.category]}
          </h2>
          <p className="max-w-prose break-words whitespace-pre-line">
            {report.description}
          </p>
          <Facts report={report} />
        </section>
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Qué se ha hecho</h2>
          {report.steps.length > 0 ? (
            <ol className="max-w-2xl divide-y rounded-2xl bg-card px-5">
              {report.steps.map((step) => (
                <li key={`${step.at}${step.kind}`} className="space-y-1 py-4">
                  <p className="font-medium">
                    {stepLabels[step.kind]}
                    {step.by && `, ${step.by}`}
                  </p>
                  {step.note && (
                    <p className="break-words whitespace-pre-line">
                      {step.note}
                    </p>
                  )}
                  <p className="text-muted-foreground">
                    {formatDate(dayOf(step.at))}, {formatTime(step.at)}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-muted-foreground">Todavía nada.</p>
          )}
        </section>
      </div>
      <AttendReport report={report} />
    </div>
  )
}

function Facts({ report }: { report: Report }) {
  const person = (who: Report["reporter"]) =>
    who && `${who.displayName ?? "Sin nombre"}, código ${who.code}`
  // The one who attends it has the account beside, with what can be done.
  const attending = report.mine && report.status !== "CLOSED"
  const facts = [
    ["Estado", statusLabels[report.status]],
    ["A cargo de", report.responsible],
    ["Terminó así", report.outcome && outcomeLabels[report.outcome]],
    ["De quién habla", report.person],
    ["Talento denunciado", report.talent],
    ["Cuenta denunciada", attending ? null : person(report.account)],
    ["Quién la envió", person(report.reporter)],
    ["Quién puede leerla", avoidLabels[report.avoid]],
    ["Enviada", formatDate(dayOf(report.createdAt))],
  ].filter(([, value]) => value)
  return (
    <dl className="grid max-w-2xl gap-x-8 gap-y-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
      {facts.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground max-sm:-mb-3">{label}</dt>
          <dd className="font-medium break-words whitespace-pre-line">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
