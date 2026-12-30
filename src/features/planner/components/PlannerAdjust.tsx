import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { savePlannerSettings } from "@/features/planner/api/planner"
import type { PlannerSettings } from "@/features/planner/api/planner"
import {
  usePlannerChange,
  usePlannerSettings,
} from "@/features/planner/hooks/usePlanner"

type Field = Exclude<keyof PlannerSettings, "version">

const fields: { name: Field; label: string; help: string }[] = [
  {
    name: "reach",
    label: "Distancia máxima, en metros",
    help: "Por las calles. Nadie se sugiere más lejos.",
  },
  {
    name: "nearReach",
    label: "Para quien necesita un lugar cerca, en metros",
    help: "Se respeta siempre.",
  },
  {
    name: "least",
    label: "Tamaño mínimo",
    help: "Sin contar a quien lidera ni a quien recibe. Desde 5.",
  },
  { name: "ideal", label: "Tamaño ideal", help: "Al que se acercan." },
  {
    name: "most",
    label: "Tamaño máximo",
    help: "Aunque quepan más en la casa.",
  },
  {
    name: "rest",
    label: "Descanso de las casas, de 0 a 3",
    help: "Con un número mayor, se evita sugerir la casa que ya recibe un grupo.",
  },
]

/** Only for who runs the platform. */
export function PlannerAdjust() {
  const { data } = usePlannerSettings(true)
  return data ? <Adjust key={data.version} settings={data} /> : null
}

function Adjust({ settings }: { settings: PlannerSettings }) {
  const [draft, setDraft] = useState<Record<Field, string>>({
    reach: String(settings.reach),
    nearReach: String(settings.nearReach),
    least: String(settings.least),
    ideal: String(settings.ideal),
    most: String(settings.most),
    rest: String(settings.rest),
  })
  const save = usePlannerChange(savePlannerSettings)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    save.mutate({
      reach: Number(draft.reach),
      nearReach: Number(draft.nearReach),
      least: Number(draft.least),
      ideal: Number(draft.ideal),
      most: Number(draft.most),
      rest: Number(draft.rest),
      version: settings.version,
    })
  }
  return (
    <details className="max-w-3xl panel px-5 py-4">
      <summary className="cursor-pointer font-semibold">Ajustes</summary>
      <form onSubmit={submit} noValidate className="space-y-5 pt-5 pb-2">
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map(({ name, label, help }) => (
            <LabeledInput
              key={name}
              label={label}
              help={help}
              type="number"
              inputMode="numeric"
              min={0}
              value={draft[name]}
              onChange={(event) => {
                setDraft({ ...draft, [name]: event.target.value })
                save.reset()
              }}
            />
          ))}
        </div>
        <FormResult error={save.error} />
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar"}
        </Button>
      </form>
    </details>
  )
}
