import type { Closeness } from "@/features/nearby/api/nearby"
import { ranges } from "@/features/nearby/labels"

export function RangeChoice({
  value,
  onChange,
  options = ranges,
}: {
  value: Closeness
  onChange: (value: Closeness) => void
  options?: typeof ranges
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">Hasta qué distancia</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((range) => (
          <label
            key={range.value}
            className="flex min-h-12 cursor-pointer items-center rounded-full border border-input px-4 font-medium select-none has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="range"
              className="sr-only"
              checked={value === range.value}
              onChange={() => onChange(range.value)}
            />
            {range.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
