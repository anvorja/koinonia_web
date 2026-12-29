import { Check } from "@/components/ui/check"
import type { Help } from "@/features/care/api/care"
import { helpLabels, helps } from "@/features/care/labels"

export function HelpFields({
  label,
  value,
  onChange,
}: {
  label: string
  value: Help[]
  onChange: (value: Help[]) => void
}) {
  return (
    <fieldset className="space-y-1">
      <legend className="font-medium">{label}</legend>
      {helps.map((help) => (
        <Check
          key={help}
          label={helpLabels[help]}
          checked={value.includes(help)}
          onChange={(checked) =>
            onChange(
              checked ? [...value, help] : value.filter((each) => each !== help)
            )
          }
        />
      ))}
    </fieldset>
  )
}
