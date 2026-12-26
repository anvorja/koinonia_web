import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { addTalent, editTalent } from "@/features/talents/api/talents"
import type {
  OwnTalent,
  TalentCategory,
  TalentDraft,
  TalentKind,
  Terms,
} from "@/features/talents/api/talents"
import { useTalentChange } from "@/features/talents/hooks/useTalents"
import {
  kindLabels,
  talentCategoryLabels,
  termsLabels,
} from "@/features/talents/labels"

const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ))

/** @param talent the one that changes; without it, a new one */
export function TalentForm({
  talent,
  onClose,
}: {
  talent?: OwnTalent
  onClose: () => void
}) {
  const [kind, setKind] = useState<TalentKind | "">(talent?.kind ?? "")
  const [category, setCategory] = useState<TalentCategory | "">(
    talent?.category ?? ""
  )
  const [title, setTitle] = useState(talent?.title ?? "")
  const [description, setDescription] = useState(talent?.description ?? "")
  const [terms, setTerms] = useState<Terms>(talent?.terms ?? "NOT_OFFERED")
  const [missing, setMissing] = useState(false)
  const save = useTalentChange((draft: TalentDraft) =>
    talent
      ? editTalent({ ...draft, id: talent.id, version: talent.version })
      : addTalent(draft)
  )
  const edited = () => {
    setMissing(false)
    save.reset()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    if (!kind || !category) return setMissing(true)
    save.mutate(
      { kind, category, title, description, terms },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={talent ? `Cambiar ${talent.title}` : "Agregar un talento"}
      className="max-w-xl space-y-5"
    >
      <LabeledSelect
        label="¿Qué es?"
        autoFocus
        value={kind}
        aria-invalid={missing && !kind}
        onChange={(event) => {
          setKind(event.target.value as TalentKind)
          edited()
        }}
      >
        <option value="" disabled>
          Elige una opción
        </option>
        {options(kindLabels)}
      </LabeledSelect>
      <LabeledInput
        label="Nombre"
        maxLength={80}
        autoComplete="off"
        value={title}
        help="Por ejemplo: electricista, guitarra o contadora."
        onChange={(event) => {
          setTitle(event.target.value)
          edited()
        }}
      />
      <LabeledSelect
        label="Área"
        value={category}
        aria-invalid={missing && !category}
        onChange={(event) => {
          setCategory(event.target.value as TalentCategory)
          edited()
        }}
      >
        <option value="" disabled>
          Elige una opción
        </option>
        {options(talentCategoryLabels)}
      </LabeledSelect>
      <LabeledTextarea
        label="Descripción (opcional)"
        rows={3}
        maxLength={300}
        value={description}
        help="No escribas aquí tu teléfono ni tu dirección."
        onChange={(event) => {
          setDescription(event.target.value)
          edited()
        }}
      />
      <LabeledSelect
        label="¿Lo ofreces?"
        value={terms}
        onChange={(event) => {
          setTerms(event.target.value as Terms)
          edited()
        }}
      >
        {options(termsLabels)}
      </LabeledSelect>
      {talent?.review === "VERIFIED" && (
        <p className="max-w-prose">
          Si cambias qué es, el nombre, el área o la descripción, la iglesia
          tendrá que revisar tu documento otra vez.
        </p>
      )}
      <FormResult
        error={missing ? new Error("Elige qué es y de qué área.") : save.error}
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
