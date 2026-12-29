import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { saveWorkshop } from "@/features/learning/api/learning"
import type { Workshop } from "@/features/learning/api/learning"
import { useLearningChange } from "@/features/learning/hooks/useLearning"
import { today } from "@/lib/dates"

export function WorkshopForm({
  workshop,
  mayTeachMinors,
  onClose,
}: {
  /** To correct it. */
  workshop?: Workshop
  mayTeachMinors: boolean
  onClose: () => void
}) {
  const [title, setTitle] = useState(workshop?.title ?? "")
  const [about, setAbout] = useState(workshop?.about ?? "")
  const [place, setPlace] = useState(workshop?.place ?? "")
  const [day, setDay] = useState(workshop?.startsAt.slice(0, 10) ?? "")
  const [from, setFrom] = useState(workshop?.startsAt.slice(11, 16) ?? "")
  const [lastDay, setLastDay] = useState(workshop?.endsAt.slice(0, 10) ?? "")
  const [until, setUntil] = useState(workshop?.endsAt.slice(11, 16) ?? "")
  const [capacity, setCapacity] = useState(String(workshop?.capacity ?? 15))
  const [minors, setMinors] = useState(workshop?.minors ?? false)
  const save = useLearningChange(saveWorkshop)
  const complete =
    title.trim() && about.trim() && place.trim() && day && from && until
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    save.mutate(
      {
        known: workshop ?? null,
        title,
        about,
        place,
        startsAt: `${day}T${from}`,
        endsAt: `${lastDay || day}T${until}`,
        capacity: Number(capacity),
        minors,
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => save.reset()}
      noValidate
      aria-label={workshop ? "Corregir el taller" : "Proponer un taller"}
      className="max-w-xl space-y-5"
    >
      <LabeledInput
        label="Qué enseñas"
        maxLength={100}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <LabeledTextarea
        label="De qué se trata"
        help="Cuenta qué van a aprender y qué deben llevar. Todo es gratis: aquí no se cobra ni se vende."
        maxLength={1000}
        value={about}
        onChange={(event) => setAbout(event.target.value)}
      />
      <LabeledInput
        label="Lugar"
        help="La iglesia o un lugar público. No escribas la dirección de una casa."
        maxLength={120}
        value={place}
        onChange={(event) => setPlace(event.target.value)}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <LabeledInput
          label="Día"
          type="date"
          min={today()}
          value={day}
          onChange={(event) => setDay(event.target.value)}
        />
        <LabeledInput
          label="Hora en que empieza"
          type="time"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <LabeledInput
          label="Último día (opcional)"
          help="Solo si dura varios días."
          type="date"
          min={day || today()}
          value={lastDay}
          onChange={(event) => setLastDay(event.target.value)}
        />
        <LabeledInput
          label="Hora en que termina"
          type="time"
          value={until}
          onChange={(event) => setUntil(event.target.value)}
        />
      </div>
      <LabeledInput
        label="Cupos"
        type="number"
        inputMode="numeric"
        min={1}
        max={300}
        value={capacity}
        onChange={(event) => setCapacity(event.target.value)}
      />
      {mayTeachMinors || minors ? (
        <Check
          label="También pueden ir menores de edad"
          help="Los inscribe el adulto que los representa."
          checked={minors}
          onChange={setMinors}
        />
      ) : (
        <p className="text-muted-foreground">
          Es para adultos. Para enseñar a menores, un pastor debe autorizarte
          antes.
        </p>
      )}
      <FormResult error={save.error} />
      <FormActions
        label={save.isPending ? "Enviando…" : "Enviar a la oficina"}
        disabled={save.isPending || !complete}
        onClose={onClose}
      />
    </form>
  )
}
