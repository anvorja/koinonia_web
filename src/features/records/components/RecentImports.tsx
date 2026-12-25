import { Link } from "react-router"
import { QueryState } from "@/components/QueryState"
import type { ImportJob } from "@/features/records/api/imports"
import { useImports } from "@/features/records/hooks/useImports"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

const summary = ({ status, totals }: ImportJob) =>
  status === "PENDING"
    ? "Falta revisarla"
    : totals
      ? `${totals.created} nuevas, ${totals.updated} actualizadas`
      : "Descartada"

export function RecentImports({ limit }: { limit?: number }) {
  const imports = useImports()
  return (
    <QueryState query={imports} empty="Todavía no hay importaciones.">
      {(jobs) => (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {jobs.slice(0, limit).map((job) => (
            <li key={job.id}>
              <Link
                to={`/administracion/importar/${job.id}`}
                className="group block rounded-lg py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="font-semibold break-words underline-offset-4 group-hover:underline">
                  {job.fileName}
                </span>
                <span className="block">{summary(job)}</span>
                <span className="block text-muted-foreground">
                  {formatDate(dayOf(job.createdAt))},{" "}
                  {formatTime(job.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </QueryState>
  )
}
