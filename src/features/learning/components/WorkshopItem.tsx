import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { TakeDown } from "@/components/TakeDown"
import { Button } from "@/components/ui/button"
import {
  cancelWorkshop,
  leaveWorkshop,
  signUp,
  takeDownLearning,
} from "@/features/learning/api/learning"
import type { Seat, Ward, Workshop } from "@/features/learning/api/learning"
import { GuestList } from "@/features/learning/components/GuestList"
import { ReportLink } from "@/features/learning/components/ReportLink"
import { WorkshopForm } from "@/features/learning/components/WorkshopForm"
import { useLearningChange } from "@/features/learning/hooks/useLearning"
import { sayPlaces, sayWhen } from "@/features/learning/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"

export function WorkshopItem({
  workshop,
  minors,
  mayTeachMinors,
}: {
  workshop: Workshop
  /** Those the reader represents. */
  minors: Ward[]
  mayTeachMinors: boolean
}) {
  const { title, mine, status } = workshop
  const remove = useLearningChange(takeDownLearning)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{title}</h3>
        <p className="font-medium">{sayWhen(workshop)}</p>
        <p className="break-words">{workshop.place}</p>
        <p className="text-muted-foreground">
          {mine ? "Lo enseñas tú" : `Lo enseña ${workshop.host}`}.{" "}
          {workshop.minors ? "También para menores." : "Para adultos."}
        </p>
        <p className="max-w-prose break-words whitespace-pre-line">
          {workshop.about}
        </p>
        {status === "PUBLISHED" && (
          <p className="font-medium">{sayPlaces(workshop)}</p>
        )}
        {status === "CANCELLED" && (
          <p className="font-medium break-words">
            Se canceló. Motivo: {workshop.answer}
          </p>
        )}
      </div>
      {mine ? (
        <OwnWorkshop workshop={workshop} mayTeachMinors={mayTeachMinors} />
      ) : (
        <Places workshop={workshop} minors={minors} />
      )}
      {!mine && status === "PUBLISHED" && (
        <TakeDown
          name={title}
          help={`Lo leen ${workshop.host} y quienes se inscribieron.`}
          change={remove}
          onSend={(reason) =>
            remove.mutate({ kind: "workshops", id: workshop.id, reason })
          }
        />
      )}
    </li>
  )
}

function Places({ workshop, minors }: { workshop: Workshop; minors: Ward[] }) {
  const join = useLearningChange(signUp)
  const { id, title, open, minorsNow, seats } = workshop
  const itself = seats.some(({ minorId }) => minorId === null)
  const others = minorsNow
    ? minors.filter((each) => !seats.some(({ minorId }) => minorId === each.id))
    : []
  return (
    <>
      {seats.map((seat) => (
        <OwnSeat key={seat.id} workshop={workshop} seat={seat} />
      ))}
      <FormResult error={join.error} />
      <div className="flex flex-wrap items-center gap-3">
        {open && !itself && (
          <Button
            variant="go"
            aria-label={`Inscribirme en ${title}`}
            disabled={join.isPending}
            onClick={() => join.mutate({ id, minorId: null })}
          >
            {workshop.free > 0 ? "Inscribirme" : "Entrar a la lista de espera"}
          </Button>
        )}
        {open &&
          others.map((minor) => (
            <Button
              key={minor.id}
              variant="outline"
              aria-label={`Inscribir a ${minor.name} en ${title}`}
              disabled={join.isPending}
              onClick={() => join.mutate({ id, minorId: minor.id })}
            >
              Inscribir a {minor.name}
            </Button>
          ))}
        <ReportLink id={workshop.hostId} name={workshop.host} />
      </div>
    </>
  )
}

function OwnSeat({ workshop, seat }: { workshop: Workshop; seat: Seat }) {
  const leave = useLearningChange(leaveWorkshop)
  const who = seat.minorId ? (seat.minorName ?? "El menor") : null
  const place = seat.waiting
    ? `en la lista de espera, en el puesto ${seat.waiting}`
    : null
  return (
    <div className="space-y-3">
      <p className="font-medium text-secondary-foreground">
        {who
          ? `${who} está ${place ?? "en la lista de inscritos"}.`
          : place
            ? `Estás ${place}.`
            : "Tienes tu cupo."}
      </p>
      {workshop.open && (
        <ConfirmAction
          label={who ? `${who} ya no va` : "Ya no voy"}
          message="El cupo pasa a la primera persona de la lista de espera. Si cambias de idea, quedas de última en la lista."
          confirmLabel="Sí, dejar el cupo"
          pendingLabel="Dejando…"
          change={leave}
          onConfirm={() => leave.mutate({ id: workshop.id, seatId: seat.id })}
        />
      )}
    </div>
  )
}

function OwnWorkshop({
  workshop,
  mayTeachMinors,
}: {
  workshop: Workshop
  mayTeachMinors: boolean
}) {
  const [doing, setDoing] = useState<"edit" | "cancel" | "guests" | null>(null)
  const cancel = useLearningChange(cancelWorkshop)
  const { id, status, version } = workshop
  const close = () => setDoing(null)
  if (doing === "edit") {
    return (
      <WorkshopForm
        workshop={workshop}
        mayTeachMinors={mayTeachMinors}
        onClose={close}
      />
    )
  }
  if (doing === "cancel") {
    return (
      <ReasonForm
        maxLength={300}
        label="Por qué lo cancelas"
        help="Lo leen quienes se inscribieron."
        action="Cancelar el taller"
        change={cancel}
        onSend={(reason) =>
          cancel.mutate({ id, reason, version }, { onSuccess: close })
        }
        onClose={close}
      />
    )
  }
  if (status === "CANCELLED") return null
  const waiting = status === "WAITING" || status === "REJECTED"
  return (
    <>
      {status === "WAITING" && <p>La oficina lo está revisando.</p>}
      {status === "REJECTED" && (
        <p className="font-medium break-words">
          No se publicó. Motivo: {workshop.answer}
        </p>
      )}
      {doing === "guests" && <GuestList id={id} />}
      <div className="flex flex-wrap gap-3">
        {status === "PUBLISHED" && (
          <Button
            variant="outline"
            aria-expanded={doing === "guests"}
            onClick={() => setDoing(doing === "guests" ? null : "guests")}
          >
            {doing === "guests" ? "Ocultar inscritos" : "Ver inscritos"}
          </Button>
        )}
        {waiting && (
          <Button variant="outline" onClick={() => setDoing("edit")}>
            Corregir
          </Button>
        )}
        {(workshop.open || status === "WAITING") && (
          <Button variant="outline" onClick={() => setDoing("cancel")}>
            Cancelar el taller
          </Button>
        )}
      </div>
    </>
  )
}
