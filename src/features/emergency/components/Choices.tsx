import { Check } from "@/components/ui/check"

export function Choices<T extends string>({
  legend,
  labels,
  value,
  onChange,
}: {
  legend: string
  labels: Record<T, string>
  value: T[]
  onChange: (value: T[]) => void
}) {
  return (
    <fieldset className="space-y-1">
      <legend className="font-medium">{legend}</legend>
      {(Object.keys(labels) as T[]).map((each) => (
        <Check
          key={each}
          label={labels[each]}
          checked={value.includes(each)}
          onChange={(checked) =>
            onChange(
              checked ? [...value, each] : value.filter((one) => one !== each)
            )
          }
        />
      ))}
    </fieldset>
  )
}
