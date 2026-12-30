import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { editGroup, proposeGroup } from "@/features/groups/api/groups"
import type {
  Day,
  GroupDetails,
  OwnGroup,
  Rhythm,
} from "@/features/groups/api/groups"
import {
  HomeFields,
  emptyHome,
  isMissing,
  toHome,
} from "@/features/groups/components/HomeFields"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { dayLabels, rhythmLabels } from "@/features/groups/labels"
import { AreaInput } from "@/features/territory/components/AreaInput"

/** @param group the one that changes; without it, a new proposal */
export function GroupForm({
  group,
  onClose,
}: {
  group?: OwnGroup
  onClose: () => void
}) {
  const official = group?.state === "OFFICIAL"
  const [name, setName] = useState(group?.name ?? "")
  const [about, setAbout] = useState(group?.about ?? "")
  const [zone, setZone] = useState(group?.zone ?? "")
  const [day, setDay] = useState<Day | "">(group?.day ?? "")
  const [time, setTime] = useState(group?.time ?? "")
  const [rhythm, setRhythm] = useState<Rhythm>(group?.rhythm ?? "EVERY_WEEK")
  const [capacity, setCapacity] = useState(String(group?.capacity ?? 10))
  const [home, setHome] = useState(emptyHome)
  const [problem, setProblem] = useState<string | null>(null)
  const save = useGroupChange<GroupDetails, unknown>((details) =>
    group
      ? editGroup({ ...details, id: group.id, version: group.version })
      : proposeGroup({ ...details, ...toHome(home) })
  )
  const edit = <T,>(set: (value: T) => void) => {
    return (value: T) => {
      set(value)
      setProblem(null)
      save.reset()
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    if (!day || !time) {
      return setProblem("Elige el día y la hora en que se reúnen.")
    }
    if (!group && isMissing(home)) {
      return setProblem(
        home.own ? "Escribe tu dirección." : "Escribe el código de esa persona."
      )
    }
    save.mutate(
      { name, about, zone, day, time, capacity: Number(capacity), rhythm },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={group ? "Cambiar el grupo" : "Proponer un grupo"}
      className="max-w-xl space-y-5"
    >
      {!official && (
        <LabeledInput
          label="Nombre del grupo"
          autoFocus
          maxLength={80}
          value={name}
          onChange={(event) => edit(setName)(event.target.value)}
        />
      )}
      <LabeledTextarea
        label="De qué se trata"
        rows={3}
        maxLength={500}
        value={about}
        help="Por ejemplo: leemos la Biblia, oramos y compartimos un café."
        onChange={(event) => edit(setAbout)(event.target.value)}
      />
      <AreaInput
        label="Barrio"
        value={zone}
        help="Elígelo de la lista si aparece. Lo ve toda la comunidad. No escribas aquí la dirección."
        onChange={(event) => edit(setZone)(event.target.value)}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <LabeledSelect
          label="Día"
          value={day}
          onChange={(event) => edit(setDay)(event.target.value as Day)}
        >
          <option value="" disabled>
            Elige un día
          </option>
          {(Object.keys(dayLabels) as Day[]).map((each) => (
            <option key={each} value={each}>
              {dayLabels[each]}
            </option>
          ))}
        </LabeledSelect>
        <LabeledInput
          label="Hora"
          type="time"
          value={time}
          onChange={(event) => edit(setTime)(event.target.value)}
        />
      </div>
      <LabeledSelect
        label="¿Cada cuánto se reúnen?"
        value={rhythm}
        help="«Dos veces al mes» es el primero y el tercero de ese día en el mes; «Una vez al mes», el primero."
        onChange={(event) => edit(setRhythm)(event.target.value as Rhythm)}
      >
        {Object.entries(rhythmLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledInput
        label="Cupos"
        type="number"
        inputMode="numeric"
        min={2}
        max={50}
        value={capacity}
        help="Cuántas personas más pueden entrar, sin contarte a ti ni a quien presta la casa."
        onChange={(event) => edit(setCapacity)(event.target.value)}
      />
      {!group && <HomeFields value={home} onChange={edit(setHome)} />}
      <FormResult error={problem ? new Error(problem) : save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending
            ? "Guardando…"
            : official
              ? "Guardar"
              : "Enviar propuesta"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
