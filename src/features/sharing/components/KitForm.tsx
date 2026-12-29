import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { saveKit } from "@/features/sharing/api/store"
import type { Category, Kit, Lot, Supply } from "@/features/sharing/api/store"
import {
  SupplyFields,
  draftOf,
  isComplete,
  supplyOf,
} from "@/features/sharing/components/SupplyFields"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import {
  amountOf,
  categoryList,
  measures,
  nameOf,
} from "@/features/sharing/storeLabels"

// The health team hands medicines over to each person.
const allowed: Category[] = categoryList.filter(
  (category) => category !== "MEDICINES"
)

const keyOf = ({ category, name, size, measure }: Supply) =>
  [category, measure, name.toLowerCase(), size?.toLowerCase() ?? ""].join("|")

/** What each family receives. It is counted as in the inventory, so it can be copied from there. */
export function KitForm({
  kit,
  lots,
  onClose,
}: {
  kit?: Kit
  lots: Lot[]
  onClose: () => void
}) {
  const [name, setName] = useState(kit?.name ?? "")
  const [families, setFamilies] = useState(String(kit?.families ?? ""))
  const [lines, setLines] = useState<Supply[]>(
    () =>
      kit?.lines.map(({ category, name, size, measure, quantity }) => ({
        category,
        name,
        size,
        measure,
        quantity,
      })) ?? []
  )
  const [draft, setDraft] = useState(() => draftOf())
  const save = useSharingChange(saveKit)
  const known = new Map<string, Supply>()
  for (const lot of lots)
    if (allowed.includes(lot.category) && !known.has(keyOf(lot)))
      known.set(keyOf(lot), lot)
  // What was written but not added yet is not lost.
  const all = isComplete(draft) ? [...lines, supplyOf(draft)] : lines
  const add = () => {
    setLines(all)
    setDraft(draftOf())
    save.reset()
  }
  const complete = name.trim() !== "" && +families > 0 && all.length > 0
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (complete && !save.isPending)
      save.mutate(
        {
          id: kit?.id ?? null,
          name,
          families: +families,
          lines: all,
          version: kit?.version ?? 0,
        },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={kit ? `Cambiar ${kit.name}` : "Nuevo mercado"}
      className="max-w-xl space-y-5"
    >
      <LabeledInput
        label="Nombre"
        maxLength={80}
        autoComplete="off"
        help="Por ejemplo, mercado básico."
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          save.reset()
        }}
      />
      <LabeledInput
        label="Para cuántas familias lo quieres"
        type="number"
        inputMode="numeric"
        min={1}
        max={1000}
        value={families}
        onChange={(event) => {
          setFamilies(event.target.value)
          save.reset()
        }}
      />
      <div className="space-y-3">
        <h4 className="font-medium">Qué recibe cada familia</h4>
        {lines.length === 0 ? (
          <p className="text-muted-foreground">Todavía no has agregado nada.</p>
        ) : (
          <ul className="divide-y panel px-5">
            {lines.map((line, index) => (
              <li
                key={keyOf(line)}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span className="min-w-0 break-words">
                  {nameOf(line)}: {amountOf(line.measure, line.quantity)}
                </span>
                <Button
                  variant="ghost"
                  aria-label={`Sacar ${nameOf(line)}`}
                  onClick={() => {
                    setLines(lines.filter((_, each) => each !== index))
                    save.reset()
                  }}
                >
                  Sacar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <fieldset className="space-y-5 panel p-5">
        <legend className="sr-only">Agregar algo</legend>
        <h4 className="font-medium">Agregar algo</h4>
        {known.size > 0 && (
          <LabeledSelect
            label="Copiar del inventario (opcional)"
            help="Así se escribe y se cuenta igual, y lo encontramos."
            value=""
            onChange={(event) => {
              const supply = known.get(event.target.value)
              if (supply) setDraft({ ...draftOf(supply), quantity: "" })
            }}
          >
            <option value="">Elige una cosa</option>
            {[...known].map(([key, supply]) => (
              <option key={key} value={key}>
                {nameOf(supply)}, por {measures[supply.measure][1]}
              </option>
            ))}
          </LabeledSelect>
        )}
        <SupplyFields
          draft={draft}
          allowed={allowed}
          quantityLabel="Cantidad por familia"
          onChange={(changed) => {
            setDraft({ ...draft, ...changed })
            save.reset()
          }}
        />
        <Button variant="outline" disabled={!isComplete(draft)} onClick={add}>
          Agregar
        </Button>
      </fieldset>
      <FormResult error={save.error} />
      <FormActions
        label={save.isPending ? "Guardando…" : "Guardar mercado"}
        disabled={save.isPending || !complete}
        onClose={onClose}
      />
    </form>
  )
}
