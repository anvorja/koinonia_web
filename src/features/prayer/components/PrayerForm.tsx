import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledSelect, LabeledTextarea } from "@/components/ui/labeled"
import { editPrayer, writePrayer } from "@/features/prayer/api/prayer"
import type {
  Audience,
  OwnPrayer,
  PrayerDraft,
} from "@/features/prayer/api/prayer"
import {
  usePrayerChange,
  usePrayerGroups,
} from "@/features/prayer/hooks/usePrayers"
import { audienceHelp, audienceLabels } from "@/features/prayer/labels"
import { useAuth } from "@/hooks/useAuth"
import { ApiError } from "@/lib/api"

const groupPrefix = "GROUP:"

/** One list says both who reads it and, if it is a group, which one. */
const toChoice = ({
  audience,
  groupId,
}: Pick<PrayerDraft, "audience" | "groupId">) =>
  audience === "GROUP" ? `${groupPrefix}${groupId}` : audience

const fromChoice = (choice: string) =>
  choice.startsWith(groupPrefix)
    ? {
        audience: "GROUP" as const,
        groupId: choice.slice(groupPrefix.length),
      }
    : { audience: choice as Exclude<Audience, "GROUP"> | "", groupId: null }

/** @param prayer the one that changes; without it, a new one */
export function PrayerForm({
  prayer,
  onClose,
}: {
  prayer?: OwnPrayer
  onClose: () => void
}) {
  const { account } = useAuth()
  const groups = usePrayerGroups().data ?? []
  const [choice, setChoice] = useState(prayer ? toChoice(prayer) : "")
  const { audience, groupId } = fromChoice(choice)
  const [anonymous, setAnonymous] = useState(prayer?.anonymous ?? false)
  const [text, setText] = useState(prayer?.text ?? "")
  const [thanks, setThanks] = useState(prayer?.thanks ?? "")
  const [missing, setMissing] = useState(false)
  const save = usePrayerChange<PrayerDraft, unknown>((draft) =>
    prayer
      ? editPrayer({ ...draft, id: prayer.id, version: prayer.version })
      : writePrayer(draft)
  )
  const edited = () => {
    setMissing(false)
    save.reset()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    if (!audience) return setMissing(true)
    save.mutate(
      { audience, groupId, anonymous, text, thanks },
      { onSuccess: onClose }
    )
  }
  const options = [
    { value: "ONLY_ME", label: audienceLabels.ONLY_ME },
    { value: "PASTORS", label: audienceLabels.PASTORS },
    ...groups.map(({ id, name }) => ({
      value: toChoice({ audience: "GROUP", groupId: id }),
      label: `${audienceLabels.GROUP}: ${name}`,
    })),
    ...(account?.communityAccess
      ? [{ value: "COMMUNITY", label: audienceLabels.COMMUNITY }]
      : []),
  ]
  // They left that group: it stays named until they choose something else.
  if (audience === "GROUP" && options.every(({ value }) => value !== choice)) {
    options.push({ value: choice, label: audienceLabels.GROUP })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={prayer ? "Cambiar la petición" : "Escribir una petición"}
      className="max-w-xl space-y-5"
    >
      <LabeledSelect
        label="¿Quién puede leerla?"
        autoFocus
        value={choice}
        aria-invalid={missing}
        help={audience && audienceHelp[audience]}
        onChange={(event) => {
          setChoice(event.target.value)
          edited()
        }}
      >
        <option value="" disabled>
          Elige una opción
        </option>
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledTextarea
        label="Tu petición"
        maxLength={600}
        value={text}
        help={
          (audience === "COMMUNITY" || audience === "GROUP") &&
          "Si hablas de otra persona, no pongas su nombre ni detalles suyos."
        }
        onChange={(event) => {
          setText(event.target.value)
          edited()
        }}
      />
      {prayer && (
        <LabeledTextarea
          label="Agradecimiento (opcional)"
          rows={3}
          maxLength={600}
          value={thanks}
          onChange={(event) => {
            setThanks(event.target.value)
            edited()
          }}
        />
      )}
      {audience && audience !== "ONLY_ME" && (
        <Check
          label="No mostrar mi nombre"
          help="Nadie lo verá, tampoco los pastores. El sistema guarda que es tuya para que puedas cambiarla o borrarla."
          checked={anonymous}
          onChange={(checked) => {
            setAnonymous(checked)
            edited()
          }}
        />
      )}
      <FormResult
        error={missing ? new Error("Elige quién puede leerla.") : save.error}
      />
      {save.error instanceof ApiError &&
        save.error.code === "CONSENT_NEEDED" && (
          <Link
            to="/perfil/privacidad"
            className="inline-block font-semibold text-secondary-foreground underline underline-offset-4"
          >
            Ir a Privacidad
          </Link>
        )}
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
