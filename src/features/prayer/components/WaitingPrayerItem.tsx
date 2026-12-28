import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import {
  publishPrayer,
  receivePrayer,
  returnPrayer,
} from "@/features/prayer/api/prayer"
import type { Audience, WaitingPrayer } from "@/features/prayer/api/prayer"
import { PrayerText } from "@/features/prayer/components/PrayerText"
import { usePrayerChange } from "@/features/prayer/hooks/usePrayers"
import { dayOf, formatDate } from "@/lib/dates"

const whoReads: Record<Audience, string> = {
  ONLY_ME: "Privada",
  PASTORS: "Solo para los pastores",
  GROUP: "Para un grupo en hogares",
  COMMUNITY: "Para la comunidad",
}

export function WaitingPrayerItem({ prayer }: { prayer: WaitingPrayer }) {
  const { author, anonymous, audience, flagged, own } = prayer
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-2">
        <p className="font-semibold break-words">
          {anonymous ? "No quiso mostrar su nombre" : (author ?? "Sin nombre")}
        </p>
        <PrayerText {...prayer} />
        <p className="text-muted-foreground">
          {whoReads[audience]}. {formatDate(dayOf(prayer.createdAt))}
        </p>
        {flagged && (
          <p className="font-medium">
            {audience === "GROUP" ? "Su grupo" : "La comunidad"} la ve ahora.
            Alguien pidió leerla de nuevo.
          </p>
        )}
      </div>
      {own ? (
        <p>La tuya la debe revisar otra persona.</p>
      ) : (
        <Decide prayer={prayer} />
      )}
    </li>
  )
}

function Decide({ prayer }: { prayer: WaitingPrayer }) {
  const { id, version, audience, flagged } = prayer
  const [returning, setReturning] = useState(false)
  const [reason, setReason] = useState("")
  const publish = usePrayerChange(publishPrayer)
  const receive = usePrayerChange(receivePrayer)
  const giveBack = usePrayerChange(returnPrayer)
  if (audience === "PASTORS") {
    return (
      <div className="space-y-3">
        <Button
          disabled={receive.isPending}
          onClick={() => receive.mutate({ id, version })}
        >
          {receive.isPending ? "Guardando…" : "Ya la leí"}
        </Button>
        <FormResult error={receive.error} />
      </div>
    )
  }
  if (returning) {
    const submit = (event: FormEvent) => {
      event.preventDefault()
      if (!giveBack.isPending) giveBack.mutate({ id, version, reason })
    }
    return (
      <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
        <LabeledTextarea
          label="¿Qué debe cambiar?"
          autoFocus
          rows={3}
          maxLength={300}
          value={reason}
          help="Lo leerá la persona que la escribió."
          onChange={(event) => {
            setReason(event.target.value)
            giveBack.reset()
          }}
        />
        <FormResult error={giveBack.error} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={giveBack.isPending}>
            {giveBack.isPending ? "Guardando…" : "Devolver"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setReturning(false)}
          >
            Volver
          </Button>
        </div>
      </form>
    )
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button
          variant="go"
          disabled={publish.isPending}
          onClick={() => publish.mutate({ id, version })}
        >
          {publish.isPending
            ? "Guardando…"
            : flagged
              ? "Dejarla publicada"
              : "Publicar"}
        </Button>
        <Button variant="outline" onClick={() => setReturning(true)}>
          Devolver
        </Button>
      </div>
      <FormResult error={publish.error} />
    </div>
  )
}
