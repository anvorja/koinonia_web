import type { BackupEvent } from "@/features/backups/api/backups"
import { formatSize, titles } from "@/features/backups/labels"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

/** One below the other, where a table does not fit. */
export function HistoryCards({ events }: { events: BackupEvent[] }) {
  return (
    <ul className="divide-y panel px-5">
      {events.map((event) => (
        <Row key={event.id} event={event} />
      ))}
    </ul>
  )
}

function Row({
  event: { kind, at, by, code, device, browser, system, address, copy },
}: {
  event: BackupEvent
}) {
  const facts = [
    ["Quién", by && `${by} (${code})`],
    [kind.startsWith("DEVICE") ? "Equipo" : "Confirmó con", device],
    ["Desde", `${browser}, ${system}`],
    ["Dirección IP", address],
    ["Archivo", copy && `${copy.name}, ${formatSize(copy.size)}`],
    ["Huella digital", copy?.digest],
  ]
  return (
    <li className="space-y-3 py-5">
      <div>
        <h2 className="font-semibold">{titles[kind]}</h2>
        <p className="text-muted-foreground">
          {formatDate(dayOf(at))}, {formatTime(at)}
          {copy && !copy.delivered && ". No se descargó completa"}
        </p>
      </div>
      <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[8rem_1fr]">
        {facts.map(
          ([label, value]) =>
            value && (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            )
        )}
      </dl>
    </li>
  )
}
