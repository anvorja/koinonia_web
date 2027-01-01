import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { Backups } from "@/features/backups/api/backups"
import { AddDevice } from "@/features/backups/components/AddDevice"
import { useRemoveDevice } from "@/features/backups/hooks/useBackups"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { formatDay, formatTime } from "@/lib/dates"

export function Devices({
  devices,
  mayAdd,
}: {
  devices: Backups["devices"]
  /** With a recent code. */
  mayAdd: boolean
}) {
  const [adding, setAdding] = useState(false)
  return (
    <section className="max-w-3xl space-y-4">
      <h2 className="text-xl font-semibold">Equipos que confirman</h2>
      <ul className="divide-y panel px-5">
        {devices.map((device) => (
          <Device key={device.id} device={device} />
        ))}
      </ul>
      {adding && mayAdd ? (
        <AddDevice onClose={() => setAdding(false)} />
      ) : mayAdd ? (
        <Button variant="outline" onClick={() => setAdding(true)}>
          Agregar otro equipo
        </Button>
      ) : (
        <p className="text-muted-foreground">
          Para agregar otro, primero escribe tu código. Uno nuevo empieza a
          servir 24 horas después, o enseguida si lo agregas con la copia
          permitida.
        </p>
      )}
    </section>
  )
}

function Device({ device }: { device: Backups["devices"][number] }) {
  const remove = useRemoveDevice()
  const { id, name, createdAt, usableFrom, lastUsedAt } = device
  const [openedAt] = useState(() => Date.now())
  const waits = Date.parse(usableFrom) > openedAt
  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium break-words">{name}</p>
        <p className="text-muted-foreground">
          Agregado: {formatDay(createdAt)}.{" "}
          {lastUsedAt
            ? `Último uso: ${formatDay(lastUsedAt)}.`
            : waits
              ? `Empieza a servir: ${formatDay(usableFrom).toLowerCase()}, ${formatTime(usableFrom)}`
              : "Todavía no se usa."}
        </p>
      </div>
      <ConfirmAction
        label="Quitar"
        message={`«${name}» ya no podrá confirmar copias.`}
        confirmLabel="Sí, quitarlo"
        pendingLabel="Quitando…"
        change={remove}
        onConfirm={() => remove.mutate(id)}
      />
    </li>
  )
}
