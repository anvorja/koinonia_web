import { QueryState } from "@/components/QueryState"
import { useOwnReports } from "@/features/safety/hooks/useSafety"
import { categoryLabels, statusLabels } from "@/features/safety/labels"
import { dayOf, formatDate } from "@/lib/dates"

export function OwnReports() {
  return (
    <QueryState
      query={useOwnReports()}
      empty="No has enviado denuncias. Aquí verás en qué va cada una."
    >
      {(reports) => (
        <ul className="max-w-2xl divide-y rounded-2xl bg-card px-5">
          {reports.map((report) => (
            <li key={report.id} className="space-y-1 py-4">
              <p className="font-medium">
                {categoryLabels[report.category]}: {statusLabels[report.status]}
              </p>
              {report.person && (
                <p className="break-words">Sobre {report.person}</p>
              )}
              <p className="break-words whitespace-pre-line">
                {report.description}
              </p>
              {report.answer && (
                <p className="font-medium break-words">
                  Respuesta: {report.answer}
                </p>
              )}
              <p className="text-muted-foreground">
                Enviada el {formatDate(dayOf(report.createdAt))}
              </p>
            </li>
          ))}
        </ul>
      )}
    </QueryState>
  )
}
