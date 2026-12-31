import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Modal } from "@/components/Modal"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import type { Due } from "@/features/retention/api/retention"
import { useErase } from "@/features/retention/hooks/useRetention"

/** Two steps, because it cannot be undone: the quantity and the acceptance. */
export function EraseDue({ due }: { due: Due }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="outline"
        aria-label={`Revisar y borrar: ${due.title}`}
        onClick={() => setOpen(true)}
      >
        Revisar y borrar
      </Button>
      {open && <EraseForm due={due} onClose={() => setOpen(false)} />}
    </>
  )
}

function EraseForm({ due, onClose }: { due: Due; onClose: () => void }) {
  const id = useId()
  const [amount, setAmount] = useState("")
  const [accepted, setAccepted] = useState(false)
  const erase = useErase()
  const ready = accepted && amount.trim() === String(due.amount)
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!ready || erase.isPending) return
    erase.mutate(
      { kind: due.kind, amount: due.amount, accepted },
      { onSuccess: onClose }
    )
  }
  return (
    <Modal title={due.title} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-4">
        <p>
          Se borrarán para siempre {due.amount}. Plazo cumplido: {due.period}.
        </p>
        {due.kind === "REPORTS" && (
          <p>
            Antes pregunta a los pastores si una autoridad pidió conservar
            alguna. Si es así, no sigas: se borran todas juntas.
          </p>
        )}
        <div className="space-y-2">
          <label htmlFor={`${id}-amount`} className="block font-medium">
            Para confirmar, escribe la cantidad: {due.amount}
          </label>
          <input
            id={`${id}-amount`}
            autoFocus
            inputMode="numeric"
            autoComplete="off"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={fieldClass}
          />
        </div>
        <label className="flex min-h-12 items-center gap-3">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
            className="size-5 shrink-0 accent-primary"
          />
          Acepto que no se puede deshacer
        </label>
        {erase.error && (
          <p role="alert" className="text-destructive">
            {erase.error.message}
          </p>
        )}
        <div className="dialog-actions">
          <Button
            type="submit"
            variant="danger"
            disabled={!ready || erase.isPending}
          >
            {erase.isPending ? "Borrando…" : "Borrar para siempre"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Volver
          </Button>
        </div>
      </form>
    </Modal>
  )
}
