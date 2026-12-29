import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { Choices } from "@/features/emergency/components/Choices"
import { offerMentor, withdrawMentor } from "@/features/learning/api/learning"
import type { Area, MentorOffer } from "@/features/learning/api/learning"
import { useLearningChange } from "@/features/learning/hooks/useLearning"
import { areaLabels, listAreas } from "@/features/learning/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function OwnMentorOffer({
  offer,
  mayTeachMinors,
}: {
  offer: MentorOffer | null
  mayTeachMinors: boolean
}) {
  const [open, setOpen] = useState(false)
  const withdraw = useLearningChange(withdrawMentor)
  if (open) {
    return (
      <OfferForm
        offer={offer}
        mayTeachMinors={mayTeachMinors}
        onClose={() => setOpen(false)}
      />
    )
  }
  if (!offer) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ofrecerme como mentor
      </Button>
    )
  }
  return (
    <div className="max-w-3xl space-y-4 panel p-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold">Te ofreciste como mentor</h3>
        <p>{listAreas(offer.areas)}</p>
        <p className="max-w-prose break-words whitespace-pre-line">
          {offer.about}
        </p>
        <p className="font-medium break-words">
          {offer.status === "WAITING"
            ? "La oficina lo está revisando."
            : offer.status === "PUBLISHED"
              ? "La comunidad ya puede verte."
              : `No está publicado. Motivo: ${offer.answer}`}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => setOpen(true)}>
          Cambiar lo que ofrezco
        </Button>
        <ConfirmAction
          label="Ya no quiero ser mentor"
          message="Dejas de aparecer y se retiran las solicitudes sin responder. Las mentorías que ya empezaron siguen."
          confirmLabel="Sí, dejar de aparecer"
          pendingLabel="Guardando…"
          change={withdraw}
          onConfirm={() => withdraw.mutate()}
        />
      </div>
    </div>
  )
}

function OfferForm({
  offer,
  mayTeachMinors,
  onClose,
}: {
  offer: MentorOffer | null
  mayTeachMinors: boolean
  onClose: () => void
}) {
  const [areas, setAreas] = useState<Area[]>(offer?.areas ?? [])
  const [about, setAbout] = useState(offer?.about ?? "")
  const [places, setPlaces] = useState(String(offer?.places ?? 1))
  const [minors, setMinors] = useState(offer?.minors ?? false)
  const save = useLearningChange(offerMentor)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!save.isPending)
      save.mutate(
        { areas, about, places: Number(places), minors },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => save.reset()}
      noValidate
      aria-label="Ofrecerme como mentor"
      className="max-w-xl space-y-5"
    >
      <Choices
        legend="¿En qué puedes ayudar?"
        labels={areaLabels}
        value={areas}
        onChange={setAreas}
      />
      <LabeledTextarea
        label="Cuenta qué sabes y cómo puedes ayudar"
        help="Una mentoría es gratis. No reemplaza la consejería de un pastor ni a un profesional de la salud."
        maxLength={600}
        value={about}
        onChange={(event) => setAbout(event.target.value)}
      />
      <LabeledInput
        label="A cuántas personas a la vez"
        help="Entre 1 y 5."
        type="number"
        inputMode="numeric"
        min={1}
        max={5}
        value={places}
        onChange={(event) => setPlaces(event.target.value)}
      />
      {(mayTeachMinors || minors) && (
        <Check
          label="También acompaño a menores de edad"
          help="Hablas solo con el adulto que los representa."
          checked={minors}
          onChange={setMinors}
        />
      )}
      {offer?.status === "PUBLISHED" && (
        <p>
          Al enviarlo, la oficina lo revisa de nuevo y mientras tanto no
          apareces.
        </p>
      )}
      <FormResult error={save.error} />
      <FormActions
        label={save.isPending ? "Enviando…" : "Enviar a la oficina"}
        disabled={
          save.isPending || areas.length === 0 || !about.trim() || !places
        }
        onClose={onClose}
      />
    </form>
  )
}
