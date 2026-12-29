import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Check } from "@/components/ui/check"
import { FormActions } from "@/features/care/components/FormActions"
import { offerSupplies } from "@/features/sharing/api/store"
import type { Category } from "@/features/sharing/api/store"
import {
  SupplyFields,
  draftOf,
  isComplete,
  supplyOf,
} from "@/features/sharing/components/SupplyFields"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useWanted } from "@/features/sharing/hooks/useStore"
import { categories, levels } from "@/features/sharing/storeLabels"

export function BringForm({ onClose }: { onClose: () => void }) {
  const [draft, setDraft] = useState(() => draftOf())
  const [fit, setFit] = useState(false)
  const offer = useSharingChange(offerSupplies)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (isComplete(draft) && !offer.isPending)
      offer.mutate({ ...supplyOf(draft), fit }, { onSuccess: onClose })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Traer insumos"
      className="max-w-xl space-y-5"
    >
      <SupplyFields
        draft={draft}
        onChange={(changed) => {
          setDraft({ ...draft, ...changed })
          offer.reset()
        }}
      />
      {draft.category && <Suggestion category={draft.category} />}
      {draft.category === "MEDICINES" && (
        <Check
          label="Está cerrada y en su empaque, no es de control especial y no necesita nevera"
          checked={fit}
          onChange={setFit}
        />
      )}
      <p className="text-muted-foreground">
        No recibimos dinero, alcohol, comida abierta ni nada vencido.
      </p>
      <FormResult error={offer.error} />
      <FormActions
        label={offer.isPending ? "Enviando…" : "Voy a traerlo"}
        disabled={offer.isPending || !isComplete(draft)}
        onClose={onClose}
      />
    </form>
  )
}

/** Only when there is already plenty of that. The person decides. */
function Suggestion({ category }: { category: Category }) {
  const { data } = useWanted()
  const chosen = data?.find((each) => each.category === category)
  if (chosen?.level !== "ENOUGH") return null
  const better = data?.filter(({ level }) => level !== "ENOUGH") ?? []
  return (
    <div role="status" className="space-y-2 rounded-panel bg-secondary p-5">
      <p className="font-semibold">Por ahora hay suficiente de esto.</p>
      {chosen.note && <p className="break-words">{chosen.note}</p>}
      {better.length > 0 && (
        <>
          <p>Hoy hace más falta:</p>
          <ul className="list-disc pl-5">
            {better.map(({ category: other, level }) => (
              <li key={other}>
                {categories[other].label} ({levels[level].toLowerCase()})
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="text-muted-foreground">Si igual quieres traerlo, puedes.</p>
    </div>
  )
}
