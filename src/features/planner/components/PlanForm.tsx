import { useId, useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import type { Day, Rhythm } from "@/features/groups/api/groups"
import { dayLabels, rhythmLabels } from "@/features/groups/labels"
import type { Goal, Slot } from "@/features/planner/api/planner"

const goals: { value: Goal; title: string; text: string }[] = [
  {
    value: "NEW_GROUP",
    title: "Abrir un grupo nuevo",
    text: "Hasta tres casas donde un grupo ayudaría más.",
  },
  {
    value: "SPREAD",
    title: "Repartir a quienes esperan",
    text: "Lugar para la mayor cantidad posible, en casas nuevas y en grupos que ya existen.",
  },
  {
    value: "GAPS",
    title: "Ver dónde faltan casas",
    text: "Los barrios donde hay gente esperando y ninguna casa sirve.",
  },
]

/** Whoever plans chooses what they want, never how it is calculated. */
export function PlanForm({
  pending,
  error,
  onPlan,
}: {
  pending: boolean
  error: Error | null
  onPlan: (search: Slot & { goal: Goal }) => void
}) {
  const id = useId()
  const [goal, setGoal] = useState<Goal>("NEW_GROUP")
  const [day, setDay] = useState<Day>("FRIDAY")
  const [time, setTime] = useState("19:00")
  const [rhythm, setRhythm] = useState<Rhythm>("EVERY_WEEK")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!pending) onPlan({ goal, day, time, rhythm })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-6">
      <fieldset>
        <legend className="mb-3 font-medium">¿Qué quieres lograr?</legend>
        <div className="divide-y panel px-5">
          {goals.map(({ value, title, text }) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-start gap-4 py-4"
            >
              <input
                type="radio"
                name={id}
                checked={goal === value}
                onChange={() => setGoal(value)}
                className="mt-1 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <span className="space-y-1">
                <span className="block font-medium">{title}</span>
                <span className="block text-muted-foreground">{text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-3">
        <LabeledSelect
          label="Día"
          value={day}
          onChange={(event) => setDay(event.target.value as Day)}
        >
          {Object.entries(dayLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </LabeledSelect>
        <LabeledInput
          label="Hora"
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
        />
        <LabeledSelect
          label="¿Cada cuánto?"
          value={rhythm}
          onChange={(event) => setRhythm(event.target.value as Rhythm)}
        >
          {Object.entries(rhythmLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </LabeledSelect>
      </div>
      <FormResult error={error} />
      <Button type="submit" disabled={pending}>
        {pending ? "Buscando…" : "Buscar"}
      </Button>
    </form>
  )
}
