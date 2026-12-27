import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { planMeeting } from "@/features/groups/api/groups"
import type { Meeting } from "@/features/groups/api/groups"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { dayOf, today } from "@/lib/dates"

const daysAhead = 60
const lastDay = () =>
  dayOf(new Date(Date.now() + daysAhead * 86_400_000).toISOString())

/** @param meeting the one that changes; without it, one more */
export function MeetingForm({
  groupId,
  usualTime,
  meeting,
  onClose,
}: {
  groupId: string
  usualTime: string
  meeting?: Meeting
  onClose: () => void
}) {
  const [day, setDay] = useState(meeting?.day ?? "")
  const [time, setTime] = useState(meeting?.time ?? usualTime)
  const [topic, setTopic] = useState(meeting?.topic ?? "")
  const [missing, setMissing] = useState(false)
  const save = useGroupChange(planMeeting)
  const edit = (set: (value: string) => void) => (value: string) => {
    set(value)
    setMissing(false)
    save.reset()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    if (!day || !time) return setMissing(true)
    save.mutate(
      { id: groupId, day, time, topic, cancelled: false },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={meeting ? "Cambiar la reunión" : "Agregar una reunión"}
      className="max-w-xl space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {!meeting && (
          <LabeledInput
            label="Fecha"
            type="date"
            autoFocus
            min={today()}
            max={lastDay()}
            value={day}
            onChange={(event) => edit(setDay)(event.target.value)}
          />
        )}
        <LabeledInput
          label="Hora"
          type="time"
          value={time}
          onChange={(event) => edit(setTime)(event.target.value)}
        />
      </div>
      <LabeledInput
        label="Tema (opcional)"
        maxLength={120}
        value={topic}
        help="Por ejemplo: Salmo 23. No escribas aquí la dirección."
        onChange={(event) => edit(setTopic)(event.target.value)}
      />
      <FormResult
        error={missing ? new Error("Elige la fecha y la hora.") : save.error}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
