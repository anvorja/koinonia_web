import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import type { Category, Measure, Supply } from "@/features/sharing/api/store"
import {
  categories,
  categoryList,
  hasSize,
  measureList,
  measures,
} from "@/features/sharing/storeLabels"

export type SupplyDraft = {
  category: Category | ""
  name: string
  size: string
  measure: Measure
  quantity: string
}

export const draftOf = (supply?: Supply): SupplyDraft => ({
  category: supply?.category ?? "",
  name: supply?.name ?? "",
  size: supply?.size ?? "",
  measure: supply?.measure ?? "UNIT",
  quantity: supply ? String(supply.quantity) : "",
})

export const isComplete = (draft: SupplyDraft) =>
  draft.category !== "" && draft.name.trim() !== "" && +draft.quantity > 0

/** What is sent. A size that no longer applies is left out. */
export const supplyOf = ({ category, ...draft }: SupplyDraft) => {
  const chosen = category || "OTHER"
  return {
    ...draft,
    category: chosen,
    size: hasSize(chosen) ? draft.size : "",
    quantity: +draft.quantity,
  }
}

export function SupplyFields({
  draft,
  allowed = categoryList,
  quantityLabel = "Cantidad",
  onChange,
}: {
  draft: SupplyDraft
  allowed?: Category[]
  quantityLabel?: string
  onChange: (changed: Partial<SupplyDraft>) => void
}) {
  return (
    <>
      <LabeledSelect
        label="Categoría"
        value={draft.category}
        onChange={(event) =>
          onChange({ category: event.target.value as Category })
        }
      >
        <option value="" disabled>
          Elige una
        </option>
        {allowed.map((category) => (
          <option key={category} value={category}>
            {categories[category].label}
          </option>
        ))}
      </LabeledSelect>
      <LabeledInput
        label="Qué es"
        maxLength={80}
        autoComplete="off"
        help="Una sola cosa. Por ejemplo, atún en agua."
        value={draft.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      {draft.category !== "" && hasSize(draft.category) && (
        <LabeledInput
          label="Talla (opcional)"
          maxLength={20}
          autoComplete="off"
          value={draft.size}
          onChange={(event) => onChange({ size: event.target.value })}
        />
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <LabeledInput
          label={quantityLabel}
          type="number"
          inputMode="numeric"
          min={1}
          value={draft.quantity}
          onChange={(event) => onChange({ quantity: event.target.value })}
        />
        <LabeledSelect
          label="Se cuenta por"
          value={draft.measure}
          onChange={(event) =>
            onChange({ measure: event.target.value as Measure })
          }
        >
          {measureList.map((measure) => (
            <option key={measure} value={measure}>
              {measures[measure][1]}
            </option>
          ))}
        </LabeledSelect>
      </div>
    </>
  )
}
