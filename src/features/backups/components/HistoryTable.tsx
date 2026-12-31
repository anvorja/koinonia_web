import type { ReactNode } from "react"
import type { BackupEvent } from "@/features/backups/api/backups"
import { formatSize, titles } from "@/features/backups/labels"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

const columns = [
  "Fecha y hora",
  "Qué pasó",
  "Quién",
  "Dispositivo",
  "Dirección IP",
  "Archivo y huella digital",
]

export function HistoryTable({ events }: { events: BackupEvent[] }) {
  return (
    <div className="overflow-x-auto panel px-5">
      <table className="w-full text-left">
        <caption className="sr-only">Historial de respaldos</caption>
        <thead className="text-sm text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="py-3 pr-5 font-medium last:pr-0"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y border-t">
          {events.map(({ copy, ...event }) => (
            <tr key={event.id} className="align-top">
              <th
                scope="row"
                className="py-4 pr-5 font-normal whitespace-nowrap"
              >
                {formatDate(dayOf(event.at))}
                <Second>{formatTime(event.at)}</Second>
              </th>
              <td className="py-4 pr-5">
                {titles[event.kind]}
                {copy && !copy.delivered && (
                  <Second>No se descargó completa</Second>
                )}
              </td>
              <td className="py-4 pr-5">
                {event.by}
                <Second>{event.code}</Second>
              </td>
              <td className="py-4 pr-5">
                {event.device ?? "Sin comprobar"}
                <Second>
                  {event.browser}, {event.system}
                </Second>
              </td>
              <td className="py-4 pr-5 break-all tabular-nums">
                {event.address}
              </td>
              <td className="py-4">
                {copy ? (
                  <>
                    <span className="break-words">
                      {copy.name}, {formatSize(copy.size)}
                    </span>
                    <Second>
                      <span className="block min-w-48 break-all">
                        {copy.digest}
                      </span>
                    </Second>
                  </>
                ) : (
                  <span className="text-muted-foreground">No aplica</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const Second = ({ children }: { children: ReactNode }) => (
  <span className="block text-sm text-muted-foreground">{children}</span>
)
