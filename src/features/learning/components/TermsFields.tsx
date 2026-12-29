import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"

export type TermsDraft = { topic: string; weeks: string; sharesPhone: boolean }

export function TermsFields({
  value,
  onChange,
}: {
  value: TermsDraft
  onChange: (value: TermsDraft) => void
}) {
  return (
    <>
      <LabeledTextarea
        label="Tema"
        help="Por ejemplo: preparar una entrevista de trabajo. No escribas diagnósticos ni datos de otras personas."
        rows={3}
        maxLength={300}
        value={value.topic}
        onChange={(event) => onChange({ ...value, topic: event.target.value })}
      />
      <LabeledInput
        label="Cuántas semanas"
        help="Entre 1 y 26."
        type="number"
        inputMode="numeric"
        min={1}
        max={26}
        value={value.weeks}
        onChange={(event) => onChange({ ...value, weeks: event.target.value })}
      />
      <PhoneCheck
        checked={value.sharesPhone}
        onChange={(sharesPhone) => onChange({ ...value, sharesPhone })}
      />
    </>
  )
}

export function PhoneCheck({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <Check
      label="Compartir mi teléfono"
      help="Es opcional. La otra persona solo lo ve mientras dura la mentoría."
      checked={checked}
      onChange={onChange}
    />
  )
}
