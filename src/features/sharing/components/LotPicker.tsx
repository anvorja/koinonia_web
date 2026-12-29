import { LabeledInput } from "@/components/ui/labeled"
import type { Lot, Wish } from "@/features/sharing/api/store"
import { amountOf, nameOf } from "@/features/sharing/storeLabels"
import { formatDate } from "@/lib/dates"

/** How much of each lot, as written. */
export type Picked = Record<string, string>

export const wishesOf = (picked: Picked): Wish[] =>
  Object.entries(picked)
    .filter(([, quantity]) => +quantity > 0)
    .map(([lotId, quantity]) => ({ lotId, quantity: +quantity }))

export const pickedOf = (wishes: Wish[]): Picked =>
  Object.fromEntries(
    wishes.map(({ lotId, quantity }) => [lotId, String(quantity)])
  )

/** What may leave the church today. What expires first goes first. */
export function LotPicker({
  lots,
  picked,
  onChange,
}: {
  lots: Lot[]
  picked: Picked
  onChange: (picked: Picked) => void
}) {
  const good = lots.filter(({ expired, needsCheck }) => !expired && !needsCheck)
  if (good.length === 0)
    return (
      <p className="text-muted-foreground">
        Por ahora no hay nada que se pueda entregar.
      </p>
    )
  return (
    <fieldset className="space-y-3">
      <legend className="font-medium">Qué y cuánto sale</legend>
      <ul className="max-h-96 divide-y overflow-y-auto panel px-5">
        {good.map((lot) => (
          <li key={lot.id} className="py-4">
            <LabeledInput
              label={nameOf(lot)}
              type="number"
              inputMode="numeric"
              min={0}
              max={lot.quantity}
              help={`Hay ${amountOf(lot.measure, lot.quantity)}${
                lot.expiresOn ? `. Vence el ${formatDate(lot.expiresOn)}` : ""
              }${lot.prescription ? ". Exige fórmula médica" : ""}`}
              value={picked[lot.id] ?? ""}
              onChange={(event) =>
                onChange({ ...picked, [lot.id]: event.target.value })
              }
            />
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
