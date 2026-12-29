import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { pickKit } from "@/features/sharing/api/store"
import type { Wish } from "@/features/sharing/api/store"
import { useKits } from "@/features/sharing/hooks/useStore"

/** Fills a delivery with what some families receive. Hidden when there is not enough for any. */
export function KitPicker({
  single = false,
  onPick,
}: {
  /** It is for one person. */
  single?: boolean
  onPick: (wishes: Wish[]) => void
}) {
  const [chosen, setChosen] = useState("")
  const [families, setFamilies] = useState("1")
  const pick = useMutation({ mutationFn: pickKit, onSuccess: onPick })
  const ready = useKits().data?.filter(({ complete }) => complete > 0) ?? []
  const kit = ready.find(({ id }) => id === chosen)
  if (ready.length === 0) return null
  return (
    <fieldset className="space-y-4 panel p-5">
      <legend className="sr-only">Llenar con un mercado</legend>
      <LabeledSelect
        label="Llenar con un mercado (opcional)"
        help="Toma primero lo que vence antes. Después puedes cambiar las cantidades."
        value={kit?.id ?? ""}
        onChange={(event) => {
          setChosen(event.target.value)
          pick.reset()
        }}
      >
        <option value="">Ninguno</option>
        {ready.map(({ id, name, complete }) => (
          <option key={id} value={id}>
            {name}: alcanza para {complete}
          </option>
        ))}
      </LabeledSelect>
      {kit && !single && (
        <LabeledInput
          label="Para cuántas familias"
          type="number"
          inputMode="numeric"
          min={1}
          max={kit.complete}
          value={families}
          onChange={(event) => {
            setFamilies(event.target.value)
            pick.reset()
          }}
        />
      )}
      <FormResult
        error={pick.error}
        done={pick.isSuccess && "Listo. Revisa las cantidades."}
      />
      {kit && (
        <Button
          variant="outline"
          disabled={pick.isPending || !(+families > 0)}
          onClick={() =>
            pick.mutate({ id: kit.id, families: single ? 1 : +families })
          }
        >
          {pick.isPending ? "Buscando…" : "Llenar cantidades"}
        </Button>
      )}
    </fieldset>
  )
}
