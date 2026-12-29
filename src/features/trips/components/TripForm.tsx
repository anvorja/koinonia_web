import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { whatsAppHelp } from "@/components/WhatsAppGroup"
import { editTrip, publishTrip } from "@/features/trips/api/trips"
import type { Meeting, Trip } from "@/features/trips/api/trips"
import { useTripChange } from "@/features/trips/hooks/useTrips"
import { dayOf, formatDay, formatTime, hourOf, today } from "@/lib/dates"

/** The event is chosen once: people asked to go there. */
export function TripForm({
  trip,
  events,
  onClose,
}: {
  trip?: Trip
  events: Meeting[]
  onClose: () => void
}) {
  const [data, setData] = useState({
    eventId: "",
    sector: trip?.sector ?? "",
    day: trip ? dayOf(trip.leavesAt) : "",
    hour: trip ? hourOf(trip.leavesAt) : "",
    seats: String(trip?.seats ?? ""),
    meeting: trip?.inside?.meeting ?? "",
    car: trip?.inside?.car ?? "",
    note: trip?.note ?? "",
    phone: trip?.inside?.phone ?? "",
    chat: trip?.inside?.chat ?? "",
  })
  const publish = useTripChange(publishTrip)
  const edit = useTripChange(editTrip)
  const pending = publish.isPending || edit.isPending
  const change = (changed: Partial<typeof data>) => {
    setData({ ...data, ...changed })
    publish.reset()
    edit.reset()
  }
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) =>
      change({ [name]: event.target.value }),
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    const { eventId, day, hour, ...rest } = data
    const draft = {
      ...rest,
      seats: Number(data.seats),
      leavesAt: day && hour ? `${day}T${hour}` : null,
    }
    const done = { onSuccess: onClose }
    if (trip)
      edit.mutate({ id: trip.id, version: trip.version, ...draft }, done)
    else publish.mutate({ eventId: eventId || null, ...draft }, done)
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={trip ? "Cambiar el viaje" : "Ofrecer mi carro"}
      className="max-w-3xl space-y-5"
    >
      {!trip && (
        <LabeledSelect
          label="Encuentro"
          value={data.eventId}
          onChange={({ target: { value } }) => {
            const chosen = events.find(({ id }) => id === value)
            change({
              eventId: value,
              day: chosen ? dayOf(chosen.startsAt) : data.day,
            })
          }}
        >
          <option value="">Elige uno</option>
          {events.map(({ id, title, startsAt }) => (
            <option key={id} value={id}>
              {title}. {formatDay(startsAt)}, {formatTime(startsAt)}
            </option>
          ))}
        </LabeledSelect>
      )}
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <LabeledInput
          label="Día de salida"
          type="date"
          min={today()}
          {...field("day")}
        />
        <LabeledInput label="Hora de salida" type="time" {...field("hour")} />
        <LabeledInput
          label="Sector de donde sales"
          maxLength={80}
          autoComplete="off"
          help="El barrio o la zona. Lo ve toda la comunidad."
          {...field("sector")}
        />
        <LabeledInput
          label="Cupos"
          type="number"
          inputMode="numeric"
          min={1}
          max={7}
          help="Uno por cinturón, sin contarte a ti."
          {...field("seats")}
        />
      </div>
      <LabeledTextarea
        label="Nota (opcional)"
        rows={3}
        maxLength={200}
        help="Por ejemplo, si también los traes de vuelta. La ve toda la comunidad."
        {...field("note")}
      />
      <fieldset className="space-y-5 border-t pt-5">
        <legend className="float-left w-full pb-5 font-semibold">
          Solo para quienes confirmes
        </legend>
        <div className="clear-both grid items-start gap-5 sm:grid-cols-2">
          <LabeledInput
            label="Punto de encuentro"
            maxLength={200}
            autoComplete="off"
            help="Un lugar público, como una portería o una estación. No escribas la dirección de una casa."
            {...field("meeting")}
          />
          <LabeledInput
            label="Cómo es el carro"
            maxLength={80}
            autoComplete="off"
            help="Marca, color y placa, para que lo reconozcan."
            {...field("car")}
          />
          <LabeledInput
            label="Tu teléfono (opcional)"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            help="Se borra al terminar el viaje."
            {...field("phone")}
          />
          <LabeledInput
            label="Enlace del grupo de WhatsApp (opcional)"
            type="url"
            inputMode="url"
            maxLength={300}
            autoComplete="off"
            help={whatsAppHelp}
            {...field("chat")}
          />
        </div>
      </fieldset>
      <FormResult error={publish.error ?? edit.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          variant={trip ? "default" : "go"}
          disabled={pending}
        >
          {pending ? "Guardando…" : trip ? "Guardar cambios" : "Publicar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
