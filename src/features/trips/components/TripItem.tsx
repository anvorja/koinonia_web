import { useState } from "react"
import type { FormEvent } from "react"
import { cn } from "cn"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { WhatsAppGroup } from "@/components/WhatsAppGroup"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { cancelTrip, closeTrip, leaveTrip } from "@/features/trips/api/trips"
import type { Inside, Trip } from "@/features/trips/api/trips"
import { AskSeatForm } from "@/features/trips/components/AskSeatForm"
import { TripForm } from "@/features/trips/components/TripForm"
import { useTripChange } from "@/features/trips/hooks/useTrips"
import {
  describeFree,
  describeTrip,
  directionsTo,
} from "@/features/trips/labels"
import { formatDay, formatTime } from "@/lib/dates"

export function TripItem({
  trip,
  ready,
}: {
  trip: Trip
  /** Nothing is missing to ask for a place. */
  ready: boolean
}) {
  const [editing, setEditing] = useState(false)
  const standing = describeTrip(trip)
  if (editing) {
    return (
      <li className="py-5">
        <TripForm trip={trip} events={[]} onClose={() => setEditing(false)} />
      </li>
    )
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">
          Desde {trip.sector}
        </h2>
        {standing && <p className="font-medium break-words">{standing}</p>}
        <p>
          Sale: {formatDay(trip.leavesAt)}, {formatTime(trip.leavesAt)}
        </p>
        <p className="break-words">
          Va a: {trip.event}, que empieza a las {formatTime(trip.eventStartsAt)}
        </p>
        {trip.note && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {trip.note}
          </p>
        )}
        <p className="text-muted-foreground">
          {!trip.own && trip.driver && `Conduce ${trip.driver}. `}
          {!trip.ended && describeFree(trip.spots)}
        </p>
      </div>
      {trip.inside && <InsideTrip inside={trip.inside} trip={trip} />}
      {trip.own ? (
        !trip.ended && <Driving trip={trip} onEdit={() => setEditing(true)} />
      ) : (
        <Riding trip={trip} ready={ready} />
      )}
    </li>
  )
}

/** What nobody else in the community sees. */
function InsideTrip({ inside, trip }: { inside: Inside; trip: Trip }) {
  const { meeting, car, phone, chat } = inside
  return (
    <div className="space-y-4">
      <div className="max-w-prose space-y-3 rounded-panel bg-secondary p-4">
        <dl className="space-y-2 break-words">
          <div>
            <dt className="font-semibold">Punto de encuentro</dt>
            <dd>{meeting}</dd>
          </div>
          <div>
            <dt className="font-semibold">Carro</dt>
            <dd>{car}</dd>
          </div>
          {phone && (
            <div>
              <dt className="font-semibold">
                {trip.own ? "Tu teléfono" : "Teléfono de quien conduce"}
              </dt>
              <dd>
                <a
                  href={`tel:${phone}`}
                  className="underline underline-offset-4"
                >
                  {phone}
                </a>
              </dd>
            </div>
          )}
        </dl>
        <a
          href={directionsTo(meeting)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Cómo llegar a ${meeting}`}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Cómo llegar
        </a>
        <p className="text-muted-foreground">
          Se abre Google Maps. Koinonía no usa tu ubicación.
        </p>
      </div>
      {chat && <WhatsAppGroup link={chat} name={`viaje a ${trip.event}`} />}
    </div>
  )
}

function Riding({ trip, ready }: { trip: Trip; ready: boolean }) {
  const { id, status, ended, receives, spots } = trip
  const leave = useTripChange(leaveTrip)
  const going = status === "CONFIRMED"
  if (ended) return null
  if (going || status === "ASKED") {
    return (
      <ConfirmAction
        label={going ? "Ya no voy" : "Retirar lo que pedí"}
        message={
          going
            ? "Tu cupo queda libre para otra persona y le avisamos a quien conduce. Si estás en el grupo de WhatsApp, sal también de allí."
            : "Quien conduce deja de verlo. Puedes volver a pedir cupo si queda alguno."
        }
        confirmLabel={going ? "Sí, ya no voy" : "Sí, retirarlo"}
        pendingLabel="Guardando…"
        change={leave}
        onConfirm={() => leave.mutate(id)}
      />
    )
  }
  if (status || !ready || !receives || spots === 0) return null
  return <AskSeatForm trip={trip} />
}

function Driving({ trip, onEdit }: { trip: Trip; onEdit: () => void }) {
  const { id, version, waiting, receives } = trip
  const [cancelling, setCancelling] = useState(false)
  const close = useTripChange(closeTrip)
  if (cancelling) {
    return <CancelForm trip={trip} onClose={() => setCancelling(false)} />
  }
  return (
    <div className="space-y-3">
      {waiting > 0 && (
        <p className="font-medium">
          {waiting === 1
            ? "1 persona espera tu respuesta"
            : `${waiting} personas esperan tu respuesta`}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Link
          to={`/transporte/${id}`}
          className={cn(
            buttonVariants({ variant: waiting > 0 ? "default" : "outline" })
          )}
        >
          Personas
        </Link>
        {receives && (
          <Button variant="outline" onClick={onEdit}>
            Cambiar
          </Button>
        )}
        <ConfirmAction
          label="El viaje terminó"
          message="Se borran el punto de encuentro, los teléfonos y los mensajes. Lo que compartiste por WhatsApp no se borra: retira a las personas del grupo, anula el enlace y deja de compartir tu ubicación."
          confirmLabel="Sí, terminó"
          pendingLabel="Guardando…"
          change={close}
          onConfirm={() => close.mutate({ id, version })}
        />
        <Button variant="outline" onClick={() => setCancelling(true)}>
          Cancelar el viaje
        </Button>
      </div>
    </div>
  )
}

function CancelForm({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const [reason, setReason] = useState("")
  const cancel = useTripChange(cancelTrip)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (cancel.isPending) return
    cancel.mutate({ id: trip.id, version: trip.version, reason })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Cancelar el viaje"
      className="max-w-xl space-y-4"
    >
      <LabeledTextarea
        label="¿Por qué se cancela?"
        autoFocus
        rows={3}
        maxLength={200}
        value={reason}
        help="Lo leerán quienes iban y quienes pidieron cupo. Si compartiste un enlace o tu ubicación por WhatsApp, anúlalos allí."
        onChange={(event) => {
          setReason(event.target.value)
          cancel.reset()
        }}
      />
      <FormResult error={cancel.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="danger" disabled={cancel.isPending}>
          {cancel.isPending ? "Guardando…" : "Sí, cancelar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
