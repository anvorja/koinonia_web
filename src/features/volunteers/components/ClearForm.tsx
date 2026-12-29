import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { clearVolunteer } from "@/features/volunteers/api/volunteers"
import type { Risk } from "@/features/volunteers/api/volunteers"
import { useVolunteerChange } from "@/features/volunteers/hooks/useVolunteers"
import { delicateRisks, riskLabels } from "@/features/volunteers/labels"
import { today } from "@/lib/dates"

export type Chosen = {
  /** Null when the code has to be written. */
  name: string | null
  code: string
  risk: Risk | ""
  basis: string
  until: string
}

export function ClearForm({
  chosen,
  onClose,
}: {
  chosen: Chosen
  onClose: () => void
}) {
  const [data, setData] = useState(chosen)
  const clear = useVolunteerChange(clearVolunteer)
  const known = chosen.code !== ""
  const field = (name: "code" | "risk" | "basis" | "until") => ({
    value: data[name],
    onChange: (change: { target: { value: string } }) => {
      setData({ ...data, [name]: change.target.value })
      clear.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (clear.isPending) return
    clear.mutate(
      {
        code: data.code,
        risk: (data.risk || null) as Risk,
        basis: data.basis,
        until: data.until || null,
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Autorizar a una persona"
      className="max-w-xl space-y-5"
    >
      {known ? (
        <p>
          <span className="font-semibold">{data.name ?? "Sin nombre"}</span>.{" "}
          {data.risk && riskLabels[data.risk]}
        </p>
      ) : (
        <>
          <LabeledInput
            label="Código de la persona"
            autoFocus
            autoComplete="off"
            help="Está en su Perfil."
            {...field("code")}
          />
          <LabeledSelect label="Tarea delicada" {...field("risk")}>
            <option value="">Elige una</option>
            {delicateRisks.map((risk) => (
              <option key={risk} value={risk}>
                {riskLabels[risk]}
              </option>
            ))}
          </LabeledSelect>
        </>
      )}
      <LabeledTextarea
        label="Qué revisaste"
        autoFocus={known}
        rows={3}
        maxLength={300}
        help="Por ejemplo, entrevista y referencias. La persona lo puede leer. No escribas datos de salud ni antecedentes."
        {...field("basis")}
      />
      <LabeledInput
        label="Último día de la autorización"
        type="date"
        min={today()}
        help="Máximo dos años. Después la revisas otra vez."
        {...field("until")}
      />
      <FormResult error={clear.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="go" disabled={clear.isPending}>
          {clear.isPending ? "Guardando…" : "Autorizar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
