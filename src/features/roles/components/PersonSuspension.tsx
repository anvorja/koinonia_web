import { useId, useState } from "react"
import type { FormEvent } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Modal } from "@/components/Modal"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { reactivateAccount, suspendAccount } from "@/features/roles/api/roles"
import type { Person } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"
import { ApiError } from "@/lib/api"
import { dayAhead, formatDate, today } from "@/lib/dates"

type Suspendable = Pick<Person, "id" | "displayName" | "suspended">

export function PersonSuspension({
  person,
  onChanged,
}: {
  person: Suspendable
  onChanged?: () => void
}) {
  const [open, setOpen] = useState(false)
  const name = person.displayName ?? "esta persona"
  const close = () => setOpen(false)
  const done = () => {
    close()
    onChanged?.()
  }
  const label = person.suspended
    ? `Reactivar la cuenta de ${name}`
    : `Suspender la cuenta de ${name}`
  return (
    <>
      <Button
        variant={person.suspended ? "outline" : "ghost"}
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        {person.suspended ? "Reactivar cuenta" : "Suspender cuenta"}
      </Button>
      {open &&
        (person.suspended ? (
          <Reactivate {...{ person, label }} onDone={done} onClose={close} />
        ) : (
          <SuspendForm {...{ person, label }} onDone={done} onClose={close} />
        ))}
    </>
  )
}

type Props = {
  person: Suspendable
  label: string
  onDone: () => void
  onClose: () => void
}

function Reactivate({ person, label, onDone, onClose }: Props) {
  const reactivate = useRoleChange(reactivateAccount)
  return (
    <ConfirmPanel
      label={label}
      message="Podrá ingresar de nuevo, con los roles que conserva."
      confirmLabel="Reactivar"
      pendingLabel="Reactivando…"
      pending={reactivate.isPending}
      error={reactivate.error}
      onConfirm={() => reactivate.mutate(person.id, { onSuccess: onDone })}
      onCancel={onClose}
    />
  )
}

/** How many days each choice lasts. */
const lengths = { week: 7, month: 30, quarter: 90 }
type Length = keyof typeof lengths | "date" | "open"

const lengthLabels: Record<Length, string> = {
  week: "Una semana",
  month: "Un mes",
  quarter: "Tres meses",
  date: "Hasta una fecha",
  open: "Hasta que la reactiven",
}

function SuspendForm({ person, label, onDone, onClose }: Props) {
  const id = useId()
  const [reason, setReason] = useState("")
  const [length, setLength] = useState<Length>("open")
  const [day, setDay] = useState("")
  const lastDay =
    length === "open"
      ? null
      : length === "date"
        ? day
        : dayAhead(lengths[length])
  const suspend = useRoleChange(suspendAccount)
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (suspend.isPending || lastDay === "") return
    suspend.mutate(
      { personId: person.id, reason, lastDay },
      { onSuccess: onDone }
    )
  }
  return (
    <Modal title={label} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-3">
        <p>
          No podrá usar su cuenta ni sus roles durante ese tiempo. El cambio
          aplica de inmediato.
        </p>
        <label htmlFor={`${id}-length`} className="block font-medium">
          ¿Por cuánto tiempo?
        </label>
        <select
          id={`${id}-length`}
          autoFocus
          value={length}
          aria-describedby={`${id}-end`}
          onChange={(event) => {
            setLength(event.target.value as Length)
            suspend.reset()
          }}
          className={fieldClass}
        >
          {Object.entries(lengthLabels).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
        {length === "date" && (
          <>
            <label htmlFor={`${id}-day`} className="block font-medium">
              Último día de la suspensión
            </label>
            <input
              id={`${id}-day`}
              type="date"
              min={today()}
              max={dayAhead(364)}
              value={day}
              onChange={(event) => {
                setDay(event.target.value)
                suspend.reset()
              }}
              className={fieldClass}
            />
          </>
        )}
        <p id={`${id}-end`} className="text-muted-foreground">
          {lastDay === null
            ? "Seguirá suspendida hasta que alguien la reactive."
            : lastDay === ""
              ? "Elige el último día, máximo dentro de un año."
              : `Podrá ingresar de nuevo después del ${formatDate(lastDay)}, sin que nadie haga nada. Al intentar ingresar, verá esa fecha.`}
        </p>
        <label htmlFor={id} className="block font-medium">
          Motivo
        </label>
        <textarea
          id={id}
          rows={3}
          value={reason}
          maxLength={300}
          aria-invalid={suspend.isError}
          aria-describedby={`${id}-help`}
          onChange={(event) => {
            setReason(event.target.value)
            if (suspend.isError) suspend.reset()
          }}
          className="w-full rounded-control border border-input bg-card px-4 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
        />
        <p
          id={`${id}-help`}
          role={suspend.error ? "alert" : undefined}
          className={
            suspend.error ? "text-destructive" : "text-muted-foreground"
          }
        >
          {suspend.error
            ? suspendError(suspend.error)
            : "Solo lo ven quienes pueden suspender cuentas. No escribas detalles íntimos."}
        </p>
        <div className="dialog-actions">
          <Button
            type="submit"
            variant="danger"
            disabled={suspend.isPending || lastDay === ""}
          >
            {suspend.isPending ? "Suspendiendo…" : "Suspender"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Volver
          </Button>
        </div>
      </form>
    </Modal>
  )
}

const suspendError = (error: Error) =>
  (error instanceof ApiError && error.details.reason) || error.message
