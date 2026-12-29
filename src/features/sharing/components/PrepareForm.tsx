import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { FormActions } from "@/features/care/components/FormActions"
import type { AskedNeed } from "@/features/sharing/api/sharing"
import { prepareSupplies } from "@/features/sharing/api/store"
import { KitPicker } from "@/features/sharing/components/KitPicker"
import {
  LotPicker,
  pickedOf,
  wishesOf,
} from "@/features/sharing/components/LotPicker"
import type { Picked } from "@/features/sharing/components/LotPicker"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useStore } from "@/features/sharing/hooks/useStore"

/** Sets something of the inventory apart for one person. */
export function PrepareForm({
  need,
  onClose,
}: {
  need: AskedNeed
  onClose: () => void
}) {
  const [picked, setPicked] = useState<Picked>({})
  const { data, error, refetch } = useStore()
  const prepare = useSharingChange(prepareSupplies)
  const lines = wishesOf(picked)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (lines.length > 0 && !prepare.isPending)
      prepare.mutate(
        { id: need.id, version: need.version, lines },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Elegir del inventario para ${need.person ?? "la persona"}`}
      className="max-w-xl space-y-5"
    >
      <KitPicker
        single
        onPick={(wishes) => {
          setPicked(pickedOf(wishes))
          prepare.reset()
        }}
      />
      <LotPicker
        lots={data.lots.filter(
          ({ category }) => need.medicine || category !== "MEDICINES"
        )}
        picked={picked}
        onChange={(next) => {
          setPicked(next)
          prepare.reset()
        }}
      />
      <p className="text-muted-foreground">
        Queda separado para esta persona y le avisamos que puede recogerlo.
      </p>
      <FormResult error={prepare.error} />
      <FormActions
        label={prepare.isPending ? "Guardando…" : "Separar para entregar"}
        disabled={prepare.isPending || lines.length === 0}
        onClose={onClose}
      />
    </form>
  )
}
