import type { BackupEvent } from "@/features/backups/api/backups"
import { formatDay, formatTime } from "@/lib/dates"

const titles: Record<BackupEvent["kind"], string> = {
  COPY_MADE: "Copia de los datos",
  PERMITTED: "Copia permitida",
  REFUSED: "Confirmación que no se pudo comprobar",
  DEVICE_ADDED: "Equipo agregado",
  DEVICE_REMOVED: "Equipo quitado",
}

/** Who did what with the copies, and from where. Nobody can change it. */
export function BackupRecord({ events }: { events: BackupEvent[] }) {
  return (
    <section className="max-w-3xl space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Registro</h2>
        <p className="text-muted-foreground">
          Nadie puede cambiarlo ni borrarlo desde la aplicación.
        </p>
      </div>
      {events.length > 0 ? (
        <ul className="divide-y panel px-5">
          {events.map((event) => (
            <Row key={event.id} event={event} />
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">Todavía no hay movimientos.</p>
      )}
    </section>
  )
}

function Row({
  event: { kind, at, by, device, browser, system, address, copy },
}: {
  event: BackupEvent
}) {
  const facts = [
    ["Quién", by],
    [kind.startsWith("DEVICE") ? "Equipo" : "Confirmó con", device],
    ["Desde", `${browser}, ${system}`],
    ["Dirección IP", address],
    ["Archivo", copy && `${copy.name}, ${formatSize(copy.size)}`],
    ["Huella digital", copy?.digest],
  ]
  return (
    <li className="space-y-3 py-5">
      <div>
        <h3 className="font-semibold">{titles[kind]}</h3>
        <p className="text-muted-foreground">
          {formatDay(at)}, {formatTime(at)}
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

const formatSize = (bytes: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "unit",
    unit: bytes < 1_000_000 ? "kilobyte" : "megabyte",
    maximumFractionDigits: 1,
  }).format(bytes / (bytes < 1_000_000 ? 1_000 : 1_000_000))
