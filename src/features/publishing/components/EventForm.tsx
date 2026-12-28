import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import type { EventDraft, ManagedEvent } from "@/features/publishing/api/events"
import { today } from "@/lib/dates"

const MAX_WEEKS = 12

/** @param onSubmit receives in how many weeks it repeats, always 1 for one that exists */
export function EventForm({
  event,
  pending,
  error,
  onSubmit,
  onEdit,
  onCancel,
}: {
  event?: ManagedEvent
  pending: boolean
  error: Error | null
  onSubmit: (draft: EventDraft, publish: boolean, weeks: number) => void
  onEdit: () => void
  onCancel: () => void
}) {
  const day = event?.startsAt.slice(0, 10) ?? ""
  const lastDay = event?.endsAt.slice(0, 10) ?? ""
  const [data, setData] = useState({
    title: event?.title ?? "",
    day,
    starts: event?.startsAt.slice(11, 16) ?? "",
    ends: event?.endsAt.slice(11, 16) ?? "",
    lastDay: lastDay === day ? "" : lastDay,
    place: event?.place ?? "",
    description: event?.description ?? "",
    audience: event?.audience ?? ("PUBLIC" as EventDraft["audience"]),
    weeks: "1",
    signUp: event?.signUp ? "yes" : "no",
    capacity: String(event?.capacity ?? ""),
  })
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (change: { target: { value: string } }) => {
      setData({ ...data, [name]: change.target.value })
      onEdit()
    },
  })
  const at = (date: string, time: string) =>
    date && time ? `${date}T${time}` : null
  const send = (publish: boolean) => {
    if (pending) return
    onSubmit(
      {
        title: data.title,
        description: data.description || null,
        place: data.place || null,
        startsAt: at(data.day, data.starts),
        endsAt: at(data.lastDay || data.day, data.ends),
        audience: data.audience,
        signUp: data.signUp === "yes",
        capacity:
          data.signUp === "yes" && data.capacity ? Number(data.capacity) : null,
      },
      publish,
      Number(data.weeks)
    )
  }
  const published = event?.status === "PUBLISHED"
  return (
    <form
      noValidate
      onSubmit={(submit: FormEvent) => {
        submit.preventDefault()
        send(!published)
      }}
      className="max-w-3xl space-y-5"
    >
      <LabeledInput
        label="Título"
        maxLength={100}
        autoComplete="off"
        {...field("title")}
      />
      <div className="grid items-start gap-5 sm:grid-cols-3">
        <LabeledInput label="Día" type="date" min={today()} {...field("day")} />
        <LabeledInput label="Empieza" type="time" {...field("starts")} />
        <LabeledInput label="Termina" type="time" {...field("ends")} />
      </div>
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <LabeledInput
          label="Día en que termina (opcional)"
          type="date"
          min={data.day || today()}
          help="Solo si es otro día, como un retiro o una vigilia."
          {...field("lastDay")}
        />
        {!event && (
          <LabeledSelect
            label="Se repite"
            help="Cada semana queda aparte: puedes cambiar o cancelar una sola."
            {...field("weeks")}
          >
            <option value="1">No, es una sola vez</option>
            {Array.from({ length: MAX_WEEKS - 1 }, (_, i) => i + 2).map(
              (weeks) => (
                <option key={weeks} value={weeks}>
                  {weeks} semanas seguidas
                </option>
              )
            )}
          </LabeledSelect>
        )}
      </div>
      <LabeledInput
        label="Lugar"
        maxLength={120}
        autoComplete="off"
        help="La sede o un sitio público. No escribas la dirección de una casa."
        {...field("place")}
      />
      <LabeledTextarea
        label="Descripción (opcional)"
        maxLength={600}
        {...field("description")}
      />
      <LabeledSelect label="Quién puede verlo" {...field("audience")}>
        <option value="PUBLIC">Cualquier persona</option>
        <option value="COMMUNITY">Solo la comunidad verificada</option>
      </LabeledSelect>
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <LabeledSelect
          label="Inscripción"
          help={
            event && event.signedUp > 0 && data.signUp === "no"
              ? "Nadie más se podrá inscribir. Quienes ya están conservan su cupo."
              : undefined
          }
          {...field("signUp")}
        >
          <option value="no">No hace falta inscribirse</option>
          <option value="yes">Las personas se inscriben</option>
        </LabeledSelect>
        {data.signUp === "yes" && (
          <LabeledInput
            label="Cupos (opcional)"
            type="number"
            inputMode="numeric"
            min={1}
            max={5000}
            help="Déjalo vacío si caben todos."
            {...field("capacity")}
          />
        )}
      </div>
      <FormResult error={error} />
      <div className="flex flex-wrap gap-3">
        <Button
          variant={published ? "default" : "go"}
          type="submit"
          disabled={pending}
        >
          {pending ? "Guardando…" : published ? "Guardar cambios" : "Publicar"}
        </Button>
        {!published && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => send(false)}
          >
            Guardar borrador
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onCancel}>
          Volver
        </Button>
      </div>
    </form>
  )
}
