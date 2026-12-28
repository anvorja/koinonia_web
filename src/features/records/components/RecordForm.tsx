import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import type {
  Baptism,
  Membership,
  OfficialRecord,
} from "@/features/people/api/people"
import { baptismLabels, membershipLabels } from "@/features/people/labels"
import type { RecordDraft } from "@/features/records/api/records"
import { today } from "@/lib/dates"

/** @param onAnyway only when the answer was that the person may be registered already */
export function RecordForm({
  record,
  suggested,
  pending,
  error,
  onSubmit,
  onAnyway,
  onEdit,
  onCancel,
}: {
  record: OfficialRecord | null
  /** What the person said, for what the record does not have yet. */
  suggested?: Partial<
    Pick<OfficialRecord, "legalName" | "birthDate" | "attendingSince">
  >
  pending: boolean
  error: Error | null
  onSubmit: (draft: RecordDraft) => void
  onAnyway?: (draft: RecordDraft) => void
  onEdit: () => void
  onCancel: () => void
}) {
  const [data, setData] = useState({
    legalName: record?.legalName ?? suggested?.legalName ?? "",
    membership: record?.membership ?? ("NEWCOMER" as Membership),
    birthDate: record?.birthDate ?? suggested?.birthDate ?? "",
    attendingSince: record?.attendingSince ?? suggested?.attendingSince ?? "",
    memberSince: record?.memberSince ?? "",
    baptism: record?.baptism ?? ("UNVERIFIED" as Baptism),
    baptizedOn: record?.baptizedOn ?? "",
    email: record?.email ?? "",
    neighborhood: record?.neighborhood ?? "",
    occupation: record?.occupation ?? "",
    campus: record?.campus ?? "",
    address: record?.address ?? "",
    note: "",
  })
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) => {
      setData({ ...data, [name]: event.target.value })
      onEdit()
    },
  })
  const draft = (): RecordDraft => ({
    ...data,
    birthDate: data.birthDate || null,
    attendingSince: data.attendingSince || null,
    memberSince: data.memberSince || null,
    baptizedOn: data.baptism === "CONFIRMED" ? data.baptizedOn || null : null,
    version: record?.version ?? 0,
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!pending) onSubmit(draft())
  }
  const declared = (name: "legalName" | "birthDate" | "attendingSince") =>
    !record?.[name] && suggested?.[name]
      ? "Es lo que declaró. Compáralo y corrígelo si hace falta."
      : undefined
  const date = { type: "date", max: today() }
  const text = { maxLength: 80, autoComplete: "off" }
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid items-start gap-x-8 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]">
        <LabeledInput
          label="Nombre completo"
          {...text}
          maxLength={120}
          help={declared("legalName")}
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
          help={declared("birthDate")}
          {...field("birthDate")}
        />
        <LabeledInput
          label="Asiste desde"
          {...date}
          help={declared("attendingSince")}
          {...field("attendingSince")}
        />
        <LabeledInput
          label="Miembro desde"
          {...date}
          {...field("memberSince")}
        />
        <LabeledSelect label="Bautismo" {...field("baptism")}>
          {Object.entries(baptismLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </LabeledSelect>
        {data.baptism === "CONFIRMED" && (
          <LabeledInput
            label="Fecha de bautismo"
            help="Déjala vacía si no se conoce."
            {...date}
            {...field("baptizedOn")}
          />
        )}
        <LabeledInput label="Sede" {...text} {...field("campus")} />
        <LabeledInput
          label="Correo"
          {...text}
          type="email"
          inputMode="email"
          maxLength={160}
          help="Lo usa para ingresar quien recibe el acceso de la oficina."
          {...field("email")}
        />
        <LabeledInput label="Barrio" {...text} {...field("neighborhood")} />
        <LabeledInput label="Ocupación" {...text} {...field("occupation")} />
        <LabeledInput
          label="Dirección"
          {...text}
          maxLength={160}
          help="Solo para las visitas. La comunidad nunca la ve."
          {...field("address")}
        />
      </div>
      <LabeledInput
        label="Motivo o soporte"
        {...text}
        maxLength={300}
        help="Por ejemplo, «Acta de bautismo». Queda en el historial."
        {...field("note")}
      />
      <FormResult error={error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </Button>
        {onAnyway && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onAnyway(draft())}
          >
            Es otra persona, guardar
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
