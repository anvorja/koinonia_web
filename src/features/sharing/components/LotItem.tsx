import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { checkLot, correctLot } from "@/features/sharing/api/store"
import type { Lot } from "@/features/sharing/api/store"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import { useSharingChange } from "@/features/sharing/hooks/useSharing"
import { useMovements } from "@/features/sharing/hooks/useStore"
import {
  amountOf,
  movementLabels,
  nameOf,
} from "@/features/sharing/storeLabels"
import { dayOf, formatDate } from "@/lib/dates"

export function LotItem({ lot, health }: { lot: Lot; health: boolean }) {
  const [open, setOpen] = useState<"count" | "discard" | "moves" | null>(null)
  const name = nameOf(lot)
  const close = () => setOpen(null)
  return (
    <li className="space-y-4 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="min-w-0 font-semibold break-words">{name}</h3>
        <p className="font-semibold tabular-nums">
          {amountOf(lot.measure, lot.quantity)}
        </p>
        <p
          className={`basis-full ${lot.soon ? "font-medium" : "text-muted-foreground"}`}
        >
          {[
            lot.expiresOn &&
              `${lot.expired ? "Venció" : lot.soon ? "Vence pronto," : "Vence"} el ${formatDate(lot.expiresOn)}`,
            lot.expired && "No se puede entregar",
            lot.prescription && "Exige fórmula médica",
            lot.needsCheck && "Falta que la revise el área de la salud",
          ]
            .filter(Boolean)
            .join(". ") || "Sin fecha de vencimiento"}
        </p>
      </div>
      {open === "count" || open === "discard" ? (
        <CorrectForm lot={lot} how={open} onClose={close} />
      ) : (
        <>
          {lot.needsCheck && health && !lot.expired && <CheckForm lot={lot} />}
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              aria-label={`Corregir cantidad: ${name}`}
              onClick={() => setOpen("count")}
            >
              Corregir cantidad
            </Button>
            <Button
              variant="outline"
              aria-label={`Descartar: ${name}`}
              onClick={() => setOpen("discard")}
            >
              Descartar
            </Button>
            <Button
              variant="ghost"
              aria-expanded={open === "moves"}
              aria-label={`Ver movimientos: ${name}`}
              onClick={() => setOpen(open === "moves" ? null : "moves")}
            >
              {open === "moves" ? "Ocultar movimientos" : "Ver movimientos"}
            </Button>
          </div>
          {open === "moves" && <Movements id={lot.id} />}
        </>
      )}
    </li>
  )
}

function CorrectForm({
  lot,
  how,
  onClose,
}: {
  lot: Lot
  how: "count" | "discard"
  onClose: () => void
}) {
  const [quantity, setQuantity] = useState("")
  const [reason, setReason] = useState("")
  const correct = useSharingChange(correctLot)
  const counting = how === "count"
  const complete = quantity !== "" && reason.trim() !== ""
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (complete && !correct.isPending)
      correct.mutate(
        {
          id: lot.id,
          version: lot.version,
          how,
          quantity: +quantity,
          reason,
        },
        { onSuccess: onClose }
      )
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <LabeledInput
        label={counting ? "Cuánto hay de verdad" : "Cuánto se descarta"}
        type="number"
        inputMode="numeric"
        min={0}
        help={`Hay anotado: ${amountOf(lot.measure, lot.quantity)}.`}
        value={quantity}
        onChange={(event) => {
          setQuantity(event.target.value)
          correct.reset()
        }}
      />
      <LabeledTextarea
        label="Motivo"
        rows={2}
        maxLength={500}
        help="Queda guardado con tu nombre. No escribas nombres de otras personas."
        value={reason}
        onChange={(event) => {
          setReason(event.target.value)
          correct.reset()
        }}
      />
      <FormResult error={correct.error} />
      <FormActions
        label={
          correct.isPending
            ? "Guardando…"
            : counting
              ? "Guardar la cantidad"
              : "Descartar"
        }
        disabled={correct.isPending || !complete}
        onClose={onClose}
      />
    </form>
  )
}

/** For the person of the health field. */
function CheckForm({ lot }: { lot: Lot }) {
  const [refusing, setRefusing] = useState(false)
  const [prescription, setPrescription] = useState(lot.prescription)
  const check = useSharingChange(checkLot)
  const { id } = lot
  if (refusing)
    return (
      <ReasonForm
        label="Por qué no se puede entregar"
        help="Sale del inventario y el motivo queda guardado."
        action="No se puede entregar"
        change={check}
        onSend={(reason) => check.mutate({ id, good: false, reason })}
        onClose={() => setRefusing(false)}
      />
    )
  return (
    <div className="space-y-4">
      <Check
        label="Exige fórmula médica"
        checked={prescription}
        // Nobody makes it easier to get than who received it said.
        onChange={(checked) => setPrescription(checked || lot.prescription)}
      />
      <FormResult error={check.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="go"
          aria-label={`Está bien: ${lot.name}`}
          disabled={check.isPending}
          onClick={() => check.mutate({ id, good: true, prescription })}
        >
          Está bien
        </Button>
        <Button
          variant="outline"
          aria-label={`No se puede entregar: ${lot.name}`}
          onClick={() => {
            check.reset()
            setRefusing(true)
          }}
        >
          No se puede entregar
        </Button>
      </div>
    </div>
  )
}

function Movements({ id }: { id: string }) {
  const { data, error, refetch } = useMovements(id)
  return (
    <QueryState query={{ data, error, refetch }} empty="Sin movimientos.">
      {(items) => (
        <ol className="space-y-3 border-l-2 pl-4">
          {items.map(({ kind, change, reason, who, when }) => (
            <li key={`${when}${change}`}>
              <p>
                <span className="font-semibold tabular-nums">
                  {change > 0 ? `+${change}` : change}
                </span>{" "}
                {movementLabels[kind]}
                {reason && `: ${reason}`}
              </p>
              <p className="text-muted-foreground">
                {formatDate(dayOf(when))}, {who ?? "Koinonía"}
              </p>
            </li>
          ))}
        </ol>
      )}
    </QueryState>
  )
}
