import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import type {
  Baptism,
  Membership,
  OfficialRecord,
} from "@/features/people/api/people"
import { baptismLabels, membershipLabels } from "@/features/people/labels"
import type { Checked, CheckedDraft } from "@/features/records/api/records"
import { today } from "@/lib/dates"

const checks = {
  legalName: "LEGAL_NAME",
  birthDate: "BIRTH_DATE",
  membership: "MEMBERSHIP",
  attendingSince: "ATTENDING_SINCE",
  baptism: "BAPTISM",
} as const satisfies Partial<Record<keyof OfficialRecord, Checked>>

type Declared = keyof typeof checks

const declaredFields = Object.keys(checks) as Declared[]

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
  suggested?: Partial<Pick<OfficialRecord, Declared>>
  pending: boolean
  error: Error | null
  onSubmit: (draft: CheckedDraft) => void
  onAnyway?: (draft: CheckedDraft) => void
  onEdit: () => void
  onCancel: () => void
}) {
  const [data, setData] = useState({
    legalName: record?.legalName ?? suggested?.legalName ?? "",
    membership:
      record?.membership ?? suggested?.membership ?? ("NEWCOMER" as Membership),
    birthDate: record?.birthDate ?? suggested?.birthDate ?? "",
    attendingSince: record?.attendingSince ?? suggested?.attendingSince ?? "",
    memberSince: record?.memberSince ?? "",
    baptism: record?.baptism ?? suggested?.baptism ?? ("UNVERIFIED" as Baptism),
    baptizedOn: record?.baptizedOn ?? "",
    email: record?.email ?? "",
    neighborhood: record?.neighborhood ?? "",
    occupation: record?.occupation ?? "",
    campus: record?.campus ?? "",
    address: record?.address ?? "",
    note: "",
  })
  const [checked, setChecked] = useState<string[]>([])
  const [missing, setMissing] = useState(false)
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) => {
      setData({ ...data, [name]: event.target.value })
      // It was given to another value.
      setChecked(checked.filter((each) => each !== name))
      onEdit()
    },
  })
  // Nothing to check in what was left empty or without verifying.
  const isDeclared = (name: Declared) =>
    !record?.[name] &&
    Boolean(suggested?.[name]) &&
    suggested?.[name] !== "UNVERIFIED"
  const toCheck = declaredFields.filter(
    (name) => isDeclared(name) && data[name] && data[name] !== "UNVERIFIED"
  )
  const ready = toCheck.every((name) => checked.includes(name))
  const check = (name: Declared, label: string) =>
    toCheck.includes(name) && (
      <Check
        label="Lo comprobé"
        name={`Lo comprobé: ${label}`}
        checked={checked.includes(name)}
        onChange={(yes) => {
          setChecked(
            yes ? [...checked, name] : checked.filter((each) => each !== name)
          )
          setMissing(false)
        }}
      />
    )
  const draft = (): CheckedDraft => ({
    ...data,
    birthDate: data.birthDate || null,
    attendingSince: data.attendingSince || null,
    memberSince: data.memberSince || null,
    baptizedOn: data.baptism === "CONFIRMED" ? data.baptizedOn || null : null,
    version: record?.version ?? 0,
    ...(toCheck.length > 0 && {
      confirmed: toCheck.map((name) => checks[name]),
    }),
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    setMissing(!ready)
    if (ready) onSubmit(draft())
  }
  const declared = (name: Declared) =>
    isDeclared(name)
      ? "Es lo que declaró. Compáralo y corrígelo si hace falta."
      : undefined
  const date = { type: "date", max: today() }
  const text = { maxLength: 80, autoComplete: "off" }
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid items-start gap-x-8 gap-y-5 sm:grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]">
        <div>
          <LabeledInput
            label="Nombre completo"
            {...text}
            maxLength={120}
            help={declared("legalName")}
            {...field("legalName")}
          />
          {check("legalName", "nombre completo")}
        </div>
        <div>
          <LabeledSelect
            label="Relación con la iglesia"
            {...field("membership")}
            help={
              declared("membership") ??
              "Cambiarla no verifica la cuenta ni muestra nada a la comunidad."
            }
          >
            {Object.entries(membershipLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </LabeledSelect>
          {check("membership", "relación con la iglesia")}
        </div>
        <div>
          <LabeledInput
            label="Fecha de nacimiento"
            {...date}
            help={declared("birthDate")}
            {...field("birthDate")}
          />
          {check("birthDate", "fecha de nacimiento")}
        </div>
        <div>
          <LabeledInput
            label="Asiste desde"
            {...date}
            help={declared("attendingSince")}
            {...field("attendingSince")}
          />
          {check("attendingSince", "asiste desde")}
        </div>
        <LabeledInput
          label="Miembro desde"
          {...date}
          {...field("memberSince")}
        />
        <div>
          <LabeledSelect
            label="Bautismo"
            help={
              isDeclared("baptism")
                ? "Es lo que declaró. Si no puedes comprobarlo, elige «Sin verificar»."
                : undefined
            }
            {...field("baptism")}
          >
            {Object.entries(baptismLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </LabeledSelect>
          {check("baptism", "bautismo")}
        </div>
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
        help={
          toCheck.length > 0
            ? "Con qué lo comprobaste. Por ejemplo, «Cédula y acta de bautismo». Queda en el historial."
            : "Por ejemplo, «Acta de bautismo». Queda en el historial."
        }
        {...field("note")}
      />
      {missing && (
        <p role="alert" className="font-medium text-destructive">
          Marca «Lo comprobé» en cada dato que declaró la persona.
        </p>
      )}
      <FormResult error={error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </Button>
        {onAnyway && (
          <Button
            type="button"
            variant="outline"
            disabled={pending || !ready}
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
