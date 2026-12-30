import { useState } from "react"
import { Link } from "react-router"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { pauseHome, withdrawHome } from "@/features/groups/api/homes"
import type { HomeOffer } from "@/features/groups/api/homes"
import { OfferHomeForm } from "@/features/groups/components/OfferHomeForm"
import { describeHome } from "@/features/groups/homeLabels"
import { useGroupChange } from "@/features/groups/hooks/useGroups"

const states: Record<HomeOffer["status"], string> = {
  WAITING: "Un pastor la está revisando",
  APPROVED: "Tu casa está aprobada",
  RETURNED: "Un pastor no la aprobó por ahora",
}

/** Their own home, with what they may do about it at any moment. */
export function OfferedHome({
  offer,
  area,
  ready,
}: {
  offer: HomeOffer
  area: string | null
  /** They may change what they offer. */
  ready: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const pause = useGroupChange(pauseHome)
  const withdraw = useGroupChange<void, null>(withdrawHome)
  if (editing) {
    return <OfferHomeForm offer={offer} onClose={() => setEditing(false)} />
  }
  return (
    <section
      aria-labelledby="mi-casa"
      className="max-w-3xl space-y-4 panel p-5"
    >
      <div className="space-y-2">
        <h2 id="mi-casa" className="text-lg font-semibold">
          {offer.paused ? "Tu casa está en pausa" : states[offer.status]}
        </h2>
        {offer.paused && (
          <p>Nadie te va a proponer reuniones hasta que la actives.</p>
        )}
        {offer.note && (
          <p className="max-w-prose break-words">
            Te escribieron: «{offer.note}». Puedes cambiarla y la revisan de
            nuevo.
          </p>
        )}
        {offer.status === "APPROVED" && !offer.paused && (
          <p className="max-w-prose">
            Antes de cada reunión te preguntamos. Tú decides.
          </p>
        )}
      </div>
      <ul className="space-y-1">
        {describeHome(offer, true).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <Area area={area} />
      <FormResult error={pause.error} />
      <div className="flex flex-wrap gap-3">
        {ready && (
          <Button variant="outline" onClick={() => setEditing(true)}>
            Cambiar
          </Button>
        )}
        <Button
          variant="outline"
          disabled={pause.isPending}
          onClick={() =>
            pause.mutate({ stop: !offer.paused, version: offer.version })
          }
        >
          {offer.paused ? "Activar" : "Pausar"}
        </Button>
        <Button variant="outline" onClick={() => setLeaving(true)}>
          Retirar mi casa
        </Button>
      </div>
      {leaving && (
        <ConfirmPanel
          label="¿Retirar tu casa?"
          message="Borramos lo que escribiste. No tienes que explicar por qué, y puedes ofrecerla de nuevo cuando quieras."
          confirmLabel="Retirar mi casa"
          pendingLabel="Retirando…"
          danger
          pending={withdraw.isPending}
          error={withdraw.error}
          onConfirm={() => withdraw.mutate()}
          onCancel={() => setLeaving(false)}
        />
      )}
    </section>
  )
}

function Area({ area }: { area: string | null }) {
  if (area) {
    return (
      <p className="max-w-prose text-muted-foreground">
        Los pastores ven tu nombre y tu barrio: {area}. No ven tu dirección.
      </p>
    )
  }
  return (
    <p className="max-w-prose text-muted-foreground">
      No sabemos en qué barrio queda. Marca tu casa en{" "}
      <Link to="/comunidad/cerca" className="font-medium underline">
        Cerca de Ti
      </Link>{" "}
      para que te propongan reuniones cercanas.
    </p>
  )
}
