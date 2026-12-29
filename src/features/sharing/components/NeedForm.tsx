import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Check } from "@/components/ui/check"
import { LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { askForGift } from "@/features/sharing/api/sharing"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"

export function NeedForm({ onClose }: { onClose: () => void }) {
  const [what, setWhat] = useState("")
  const [medicine, setMedicine] = useState(false)
  const ask = useSharingChange(askForGift)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!ask.isPending)
      ask.mutate({ giftId: null, what, medicine }, { onSuccess: onClose })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Pedir algo que necesito"
      className="max-w-xl space-y-5"
    >
      <LabeledTextarea
        label="Qué necesitas"
        rows={3}
        maxLength={500}
        help="Lo leen solo los pastores y la secretaría. No cuentes diagnósticos."
        value={what}
        onChange={(event) => {
          setWhat(event.target.value)
          ask.reset()
        }}
      />
      <Check
        label="Es una medicina"
        help="Si exige fórmula, llevas tu fórmula médica vigente al recogerla. No guardamos copia. La iglesia no receta ni recomienda medicinas."
        checked={medicine}
        onChange={(checked) => {
          setMedicine(checked)
          ask.reset()
        }}
      />
      <p className="text-muted-foreground">
        En una emergencia, llama primero al 123.
      </p>
      <FormResult error={ask.error} />
      <FormActions
        label={ask.isPending ? "Enviando…" : "Pedir"}
        disabled={ask.isPending || !what.trim()}
        onClose={onClose}
      />
    </form>
  )
}
