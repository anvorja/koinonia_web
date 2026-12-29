import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { askForSeat } from "@/features/trips/api/trips"
import type { Trip } from "@/features/trips/api/trips"
import { useTripChange } from "@/features/trips/hooks/useTrips"

const most = 4

/** A button that opens the form. */
export function AskSeatForm({ trip }: { trip: Trip }) {
  const [writing, setWriting] = useState(false)
  const [data, setData] = useState({ places: "1", phone: "", message: "" })
  const ask = useTripChange(askForSeat)
  const label = `Pedir cupo desde ${trip.sector}`
  if (!writing) {
    return (
      <Button
        variant="outline"
        aria-label={label}
        onClick={() => setWriting(true)}
      >
        Pedir cupo
      </Button>
    )
  }
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (change: { target: { value: string } }) => {
      setData({ ...data, [name]: change.target.value })
      ask.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (ask.isPending) return
    ask.mutate({ id: trip.id, ...data, places: Number(data.places) })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={label}
      className="max-w-xl space-y-4"
    >
      <LabeledSelect
        label="Cupos que necesitas"
        autoFocus
        help="Cuéntate a ti y a quienes van contigo, también a los niños."
        {...field("places")}
      >
        {Array.from({ length: Math.min(trip.spots, most) }, (_, index) => (
          <option key={index} value={index + 1}>
            {index + 1}
          </option>
        ))}
      </LabeledSelect>
      <LabeledInput
        label="Tu teléfono (opcional)"
        type="tel"
        autoComplete="tel"
        maxLength={20}
        help="Lo ve solo quien conduce, y solo si te confirma. Se borra al terminar el viaje."
        {...field("phone")}
      />
      <LabeledTextarea
        label="Mensaje para quien conduce (opcional)"
        rows={3}
        maxLength={200}
        help="Por ejemplo, si llevas silla de ruedas o un coche de bebé. Verá tu nombre y este mensaje."
        {...field("message")}
      />
      <FormResult error={ask.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={ask.isPending}>
          {ask.isPending ? "Enviando…" : "Enviar"}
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
