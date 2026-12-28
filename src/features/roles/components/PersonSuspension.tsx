import { useId, useState } from "react"
import type { FormEvent } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Modal } from "@/components/Modal"
import { Button } from "@/components/ui/button"
import { reactivateAccount, suspendAccount } from "@/features/roles/api/roles"
import type { Person } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"
import { ApiError } from "@/lib/api"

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

function SuspendForm({ person, label, onDone, onClose }: Props) {
  const id = useId()
  const [reason, setReason] = useState("")
  const suspend = useRoleChange(suspendAccount)
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (suspend.isPending) return
    suspend.mutate({ personId: person.id, reason }, { onSuccess: onDone })
  }
  return (
    <Modal title={label} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-3">
        <p>
          No podrá usar su cuenta ni sus roles hasta que la reactiven. El cambio
          aplica de inmediato.
        </p>
        <label htmlFor={id} className="block font-medium">
          Motivo
        </label>
        <textarea
          id={id}
          autoFocus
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
        <div className="flex flex-wrap gap-3">
          <Button type="submit" variant="danger" disabled={suspend.isPending}>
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
