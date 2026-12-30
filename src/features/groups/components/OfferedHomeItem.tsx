import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { decideHome } from "@/features/groups/api/homes"
import type { HomeOffer, OfferedHome } from "@/features/groups/api/homes"
import { describeHome } from "@/features/groups/homeLabels"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { dayOf, formatDate } from "@/lib/dates"

const states: Record<HomeOffer["status"], string> = {
  WAITING: "Por revisar",
  APPROVED: "Aprobada",
  RETURNED: "No aprobada",
}

export function OfferedHomeItem({
  home,
  decides,
}: {
  home: OfferedHome
  decides: boolean
}) {
  const { offer } = home
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-lg font-semibold break-words">
            {home.host ?? "Alguien sin nombre"}
          </h2>
          <Badge tone={offer.status === "APPROVED" ? "success" : "neutral"}>
            {states[offer.status]}
          </Badge>
          {offer.paused && <Badge tone="neutral">En pausa</Badge>}
        </div>
        <p className="font-medium">
          {home.area ?? "Todavía no sabemos en qué barrio queda"}
        </p>
        <ul className="space-y-1">
          {describeHome(offer).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="text-muted-foreground">
          La ofreció el {formatDate(dayOf(offer.createdAt))}
        </p>
        {offer.note && (
          <p className="max-w-prose break-words">
            Le respondieron: {offer.note}
          </p>
        )}
      </div>
      {home.own ? (
        <p>La tuya la debe revisar otro pastor.</p>
      ) : (
        decides && <Decide id={home.id} offer={offer} />
      )}
    </li>
  )
}

function Decide({ id, offer }: { id: string; offer: HomeOffer }) {
  const { version, status } = offer
  const [refusing, setRefusing] = useState(false)
  const [reason, setReason] = useState("")
  const decide = useGroupChange(decideHome)
  if (status === "RETURNED") return null
  if (refusing) {
    const submit = (event: FormEvent) => {
      event.preventDefault()
      if (!decide.isPending) {
        decide.mutate({ id, version, approve: false, reason })
      }
    }
    return (
      <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
        <LabeledTextarea
          label="¿Por qué?"
          autoFocus
          rows={3}
          maxLength={300}
          value={reason}
          help="Lo leerá quien ofrece la casa."
          onChange={(event) => {
            setReason(event.target.value)
            decide.reset()
          }}
        />
        <FormResult error={decide.error} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={decide.isPending}>
            {decide.isPending ? "Guardando…" : "Confirmar"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRefusing(false)
              decide.reset()
            }}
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
        {status === "WAITING" && (
          <Button
            variant="go"
            disabled={decide.isPending}
            onClick={() => decide.mutate({ id, version, approve: true })}
          >
            {decide.isPending ? "Guardando…" : "Aprobar"}
          </Button>
        )}
        <Button variant="outline" onClick={() => setRefusing(true)}>
          {status === "WAITING" ? "No aprobar" : "Quitar la aprobación"}
        </Button>
      </div>
      <FormResult error={decide.error} />
    </div>
  )
}
