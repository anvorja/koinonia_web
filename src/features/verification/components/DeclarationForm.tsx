import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import type { Baptism, Membership } from "@/features/people/api/people"
import type { Declaration } from "@/features/verification/api/declarations"
import { useSendDeclaration } from "@/features/verification/hooks/useDeclarations"
import { baptismOptions, relationOptions } from "@/features/verification/labels"
import { today } from "@/lib/dates"

export function DeclarationForm({
  sent,
  onSent,
  onCancel,
}: {
  sent: Declaration | null
  onSent: () => void
  onCancel?: () => void
}) {
  const [data, setData] = useState({
    legalName: sent?.legalName ?? "",
    birthDate: sent?.birthDate ?? "",
    membership: sent?.membership ?? ("NEWCOMER" as Membership),
    attendingSince: sent?.attendingSince ?? "",
    baptism: sent?.baptism ?? ("UNVERIFIED" as Baptism),
    phone: sent?.phone ?? "",
    reference: sent?.reference ?? "",
  })
  const send = useSendDeclaration()
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) => {
      setData({ ...data, [name]: event.target.value })
      send.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!send.isPending)
      send.mutate(
        {
          ...data,
          birthDate: data.birthDate || null,
          attendingSince: data.attendingSince || null,
        },
        { onSuccess: onSent }
      )
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-5">
      <div className="grid items-start gap-x-8 gap-y-5 lg:grid-cols-2">
        <LabeledInput
          label="Nombre completo"
          autoComplete="name"
          maxLength={120}
          help="Como aparece en tu documento."
          {...field("legalName")}
        />
        <LabeledInput
          label="Fecha de nacimiento"
          type="date"
          max={today()}
          autoComplete="bday"
          {...field("birthDate")}
        />
        <LabeledSelect
          label="Tu relación con la iglesia"
          {...field("membership")}
        >
          {relationOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </LabeledSelect>
        <LabeledInput
          label="¿Desde cuándo asistes?"
          type="date"
          max={today()}
          help="Si no recuerdas el día, pon uno aproximado o déjala vacía."
          {...field("attendingSince")}
        />
        <LabeledSelect label="¿Te bautizaste?" {...field("baptism")}>
          {baptismOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </LabeledSelect>
        <LabeledInput
          label="Teléfono (opcional)"
          type="tel"
          autoComplete="tel"
          maxLength={25}
          help="Solo para aclarar esta solicitud."
          {...field("phone")}
        />
      </div>
      <LabeledTextarea
        label="¿Quién te conoce en la iglesia? (opcional)"
        rows={3}
        maxLength={300}
        help="Por ejemplo, el grupo al que vas o quién te invitó."
        {...field("reference")}
      />
      <FormResult error={send.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={send.isPending}>
          {send.isPending ? "Enviando…" : "Enviar a la iglesia"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Volver
          </Button>
        )}
      </div>
    </form>
  )
}
