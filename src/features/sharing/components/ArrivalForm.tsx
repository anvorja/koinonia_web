import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Check } from "@/components/ui/check"
import { LabeledInput } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { receiveSupplies } from "@/features/sharing/api/store"
import type { Category, ExpectedOffer } from "@/features/sharing/api/store"
import {
  SupplyFields,
  draftOf,
  isComplete,
  supplyOf,
} from "@/features/sharing/components/SupplyFields"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { needsDate } from "@/features/sharing/storeLabels"
import { today } from "@/lib/dates"

/** Someone counts what is in front of them. */
export function ArrivalForm({
  offer,
  allowed,
  onClose,
}: {
  /** What the person said; without it, they came without saying it. */
  offer?: ExpectedOffer
  allowed: Category[]
  onClose: () => void
}) {
  const [draft, setDraft] = useState(() => draftOf(offer))
  const [more, setMore] = useState({
    expiresOn: "",
    prescription: false,
    fit: false,
  })
  const receive = useSharingChange(receiveSupplies)
  const { category } = draft
  const dated = category !== "" && needsDate(category)
  const change = (changed: Partial<typeof more>) => {
    setMore({ ...more, ...changed })
    receive.reset()
  }
  const complete = isComplete(draft) && (!dated || more.expiresOn !== "")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (complete && !receive.isPending)
      receive.mutate(
        {
          ...supplyOf(draft),
          ...more,
          expiresOn: more.expiresOn || null,
          offerId: offer?.id ?? null,
        },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={offer ? `Recibir: ${offer.name}` : "Anotar lo que llegó"}
      className="max-w-xl space-y-5"
    >
      <SupplyFields
        draft={draft}
        allowed={allowed}
        onChange={(changed) => {
          setDraft({ ...draft, ...changed })
          receive.reset()
        }}
      />
      <LabeledInput
        label={dated ? "Fecha de vencimiento" : "Vence el (opcional)"}
        type="date"
        min={today()}
        help="La que dice el empaque. Si hay varias fechas, anota cada una por aparte."
        value={more.expiresOn}
        onChange={(event) => change({ expiresOn: event.target.value })}
      />
      {category === "MEDICINES" && (
        <>
          <Check
            label="Exige fórmula médica"
            help="Los antibióticos siempre la exigen."
            checked={more.prescription}
            onChange={(prescription) => change({ prescription })}
          />
          <Check
            label="Está cerrada y en su empaque, no es de control especial y no necesita nevera"
            checked={more.fit}
            onChange={(fit) => change({ fit })}
          />
        </>
      )}
      <FormResult error={receive.error} />
      <FormActions
        label={receive.isPending ? "Guardando…" : "Sumar al inventario"}
        disabled={receive.isPending || !complete}
        onClose={onClose}
      />
    </form>
  )
}
