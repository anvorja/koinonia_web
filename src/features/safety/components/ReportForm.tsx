import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { sendReport } from "@/features/safety/api/safety"
import type { Avoid, ReportCategory } from "@/features/safety/api/safety"
import { useSafetyChange } from "@/features/safety/hooks/useSafety"
import { avoidLabels, categoryLabels } from "@/features/safety/labels"

/** @param about the person whose profile was open; without it, they are described */
export function ReportForm({
  about,
  onDone,
  onCancel,
}: {
  about: {
    accountId: string
    name: string
    talent: { id: string; title: string } | null
  } | null
  onDone: () => void
  onCancel: () => void
}) {
  const [category, setCategory] = useState<ReportCategory | "">("")
  const [person, setPerson] = useState("")
  const [description, setDescription] = useState("")
  const [avoid, setAvoid] = useState<Avoid>("NOBODY")
  const [missing, setMissing] = useState(false)
  const send = useSafetyChange(sendReport)
  const edited = () => {
    setMissing(false)
    send.reset()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (send.isPending) return
    if (!category) return setMissing(true)
    send.mutate(
      {
        category,
        description,
        person: about ? about.name : person,
        accountId: about?.accountId ?? null,
        talentId: about?.talent?.id ?? null,
        avoid,
      },
      { onSuccess: onDone }
    )
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-6">
      {about ? (
        <p className="text-lg">
          Sobre <strong className="break-words">{about.name}</strong>
          {about.talent && (
            <>
              , por su talento{" "}
              <strong className="break-words">«{about.talent.title}»</strong>
            </>
          )}
        </p>
      ) : (
        <LabeledInput
          label="¿De quién se trata?"
          maxLength={200}
          autoComplete="off"
          value={person}
          help="Su nombre o cómo reconocerla. Si no lo sabes, déjalo vacío."
          onChange={(event) => {
            setPerson(event.target.value)
            edited()
          }}
        />
      )}
      <LabeledSelect
        label="¿Qué pasó?"
        value={category}
        aria-invalid={missing}
        onChange={(event) => {
          setCategory(event.target.value as ReportCategory)
          edited()
        }}
      >
        <option value="" disabled>
          Elige una opción
        </option>
        {Object.entries(categoryLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledTextarea
        label="Cuéntanos"
        rows={6}
        maxLength={2000}
        value={description}
        help="Qué pasó, cuándo y dónde. Escribe solo lo necesario para entenderlo."
        onChange={(event) => {
          setDescription(event.target.value)
          edited()
        }}
      />
      <LabeledSelect
        label="¿Quién puede leerla?"
        value={avoid}
        help="Si se trata de alguien de ese equipo, déjalo por fuera. Nadie lee una denuncia sobre su propia cuenta."
        onChange={(event) => setAvoid(event.target.value as Avoid)}
      >
        {Object.entries(avoidLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <p className="max-w-prose text-muted-foreground">
        No le avisamos a la persona. El equipo sí verá que la enviaste tú, para
        poder ayudarte.
      </p>
      <FormResult error={missing ? new Error("Elige qué pasó.") : send.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={send.isPending}>
          {send.isPending ? "Enviando…" : "Enviar denuncia"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Volver
        </Button>
      </div>
    </form>
  )
}
