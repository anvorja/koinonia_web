import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { WhatsAppGroup } from "@/components/WhatsAppGroup"
import { describeLeaders, describeSpots } from "@/features/groups/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  leaveService,
  offerService,
} from "@/features/volunteers/api/volunteers"
import type { Service } from "@/features/volunteers/api/volunteers"
import { ServiceFacts } from "@/features/volunteers/components/ServiceFacts"
import { useVolunteerChange } from "@/features/volunteers/hooks/useVolunteers"
import { describeStanding } from "@/features/volunteers/labels"
import { useWatching } from "@/hooks/useWatching"
import { formatDate } from "@/lib/dates"

export function ServiceItem({
  service,
  ready,
}: {
  service: Service
  /** Nothing is missing to offer oneself. */
  ready: boolean
}) {
  const { id, title, status, receives, ended, leading } = service
  const leave = useVolunteerChange(leaveService)
  const watching = useWatching()
  const standing = describeStanding(service)
  const serving = status === "ASSIGNED"
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{title}</h2>
        <p className="font-medium">{standing ?? service.ministry}</p>
        {standing && <p>{service.ministry}</p>}
        <ServiceFacts {...service} />
        <p className="text-muted-foreground">
          {describeLeaders(service.leaders)}.
          {!ended && !serving && (
            <>
              {" "}
              {describeSpots(service.spots)}.{" "}
              {watching ? "Recibe personas" : "Puedes ofrecerte"} hasta el{" "}
              {formatDate(service.until)}
            </>
          )}
        </p>
      </div>
      {service.chat && <WhatsAppGroup link={service.chat} name={title} />}
      {leading && <p>Eres líder de este ministerio.</p>}
      {(serving || status === "ASKED") && !ended && (
        <ConfirmAction
          label={serving ? "Dejar de servir aquí" : "Retirar mi ofrecimiento"}
          message={
            serving
              ? "Le avisamos a quien lidera para que busque a otra persona. Si estás en el grupo de WhatsApp, sal también de allí."
              : "Quien lidera deja de verlo. Puedes volver a ofrecerte cuando quieras."
          }
          confirmLabel={serving ? "Sí, dejar de servir" : "Sí, retirarlo"}
          pendingLabel="Guardando…"
          change={leave}
          onConfirm={() => leave.mutate(id)}
        />
      )}
      {!status && !leading && ready && receives && service.spots > 0 && (
        <Offer service={service} />
      )}
    </li>
  )
}

function Offer({ service }: { service: Service }) {
  const [writing, setWriting] = useState(false)
  const [message, setMessage] = useState("")
  const offer = useVolunteerChange(offerService)
  const label = `Ofrecerme para ${service.title}`
  if (!writing) {
    return (
      <Button
        variant="outline"
        aria-label={label}
        onClick={() => setWriting(true)}
      >
        Ofrecerme
      </Button>
    )
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!offer.isPending) offer.mutate({ id: service.id, message })
  }
  const waits = service.risk !== "NONE" && !service.cleared
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={label}
      className="max-w-xl space-y-4"
    >
      <LabeledTextarea
        label="Mensaje para quien lidera (opcional)"
        autoFocus
        rows={3}
        maxLength={300}
        value={message}
        help={`Verá tu nombre y este mensaje.${waits ? " Como es una tarea delicada, un pastor hablará primero contigo." : ""}`}
        onChange={(event) => {
          setMessage(event.target.value)
          offer.reset()
        }}
      />
      <FormResult error={offer.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={offer.isPending}>
          {offer.isPending ? "Enviando…" : "Enviar"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setWriting(false)}
        >
          Volver
        </Button>
      </div>
    </form>
  )
}
