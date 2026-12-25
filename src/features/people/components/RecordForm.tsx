import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { saveRecord } from "@/features/people/api/people"
import type { Membership, OfficialRecord } from "@/features/people/api/people"
import { useOfficeChange } from "@/features/people/hooks/usePeopleData"
import { membershipLabels } from "@/features/people/labels"
import { today } from "@/lib/dates"

export function RecordForm({
  accountId,
  record,
  onClose,
}: {
  accountId: string
  record: OfficialRecord | null
  onClose: () => void
}) {
  const [data, setData] = useState({
    legalName: record?.legalName ?? "",
    membership: record?.membership ?? ("NEWCOMER" as Membership),
    birthDate: record?.birthDate ?? "",
    attendingSince: record?.attendingSince ?? "",
    memberSince: record?.memberSince ?? "",
    baptizedOn: record?.baptizedOn ?? "",
    note: "",
  })
  const save = useOfficeChange(saveRecord)
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) => {
      setData({ ...data, [name]: event.target.value })
      save.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    save.mutate(
      {
        accountId,
        ...data,
        birthDate: data.birthDate || null,
        attendingSince: data.attendingSince || null,
        memberSince: data.memberSince || null,
        baptizedOn: data.baptizedOn || null,
        version: record?.version ?? 0,
      },
      { onSuccess: onClose }
    )
  }
  const date = { type: "date", max: today() }
  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-5">
      <LabeledInput
        label="Nombre completo"
        maxLength={120}
        autoComplete="off"
        {...field("legalName")}
      />
      <LabeledSelect
        label="Relación con la iglesia"
        {...field("membership")}
        help="Cambiarla no verifica la cuenta ni muestra nada a la comunidad."
      >
        {Object.entries(membershipLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledInput
        label="Fecha de nacimiento"
        {...date}
        {...field("birthDate")}
      />
      <LabeledInput
        label="Asiste desde"
        {...date}
        {...field("attendingSince")}
      />
      <LabeledInput label="Miembro desde" {...date} {...field("memberSince")} />
      <LabeledInput label="Bautismo" {...date} {...field("baptizedOn")} />
      <LabeledInput
        label="Motivo o soporte"
        maxLength={300}
        autoComplete="off"
        help="Por ejemplo, «Acta de bautismo». Queda en el historial."
        {...field("note")}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
      </div>
      <FormResult error={save.error} />
    </form>
  )
}
