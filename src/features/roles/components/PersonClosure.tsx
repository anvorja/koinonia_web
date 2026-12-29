import { useId, useState } from "react"
import type { FormEvent } from "react"
import { cn } from "cn"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Modal } from "@/components/Modal"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { closeAccount, reopenAccount } from "@/features/roles/api/roles"
import type { Person } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"

/** Deletes an account, or undoes it while there is time. */
export function PersonClosure({ person }: { person: Person }) {
  const [open, setOpen] = useState(false)
  const reopen = useRoleChange(reopenAccount)
  const name = person.displayName ?? "esta persona"
  const close = () => setOpen(false)
  const label = person.closed
    ? `Deshacer el borrado de ${name}`
    : `Borrar la cuenta de ${name}`
  return (
    <>
      <Button
        variant={person.closed ? "outline" : "ghost"}
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        {person.closed ? "Deshacer el borrado" : "Borrar cuenta"}
      </Button>
      {open &&
        (person.closed ? (
          <ConfirmPanel
            label={label}
            message="Podrá ingresar de nuevo, con los roles y los datos que tenía."
            confirmLabel="Deshacer el borrado"
            pendingLabel="Guardando…"
            pending={reopen.isPending}
            error={reopen.error}
            onConfirm={() => reopen.mutate(person.id, { onSuccess: close })}
            onCancel={close}
          />
        ) : (
          <CloseForm {...{ person, name, label }} onClose={close} />
        ))}
    </>
  )
}

function CloseForm({
  person,
  name,
  label,
  onClose,
}: {
  person: Person
  name: string
  label: string
  onClose: () => void
}) {
  const id = useId()
  const [reason, setReason] = useState("")
  const [code, setCode] = useState("")
  const remove = useRoleChange(closeAccount)
  const ready =
    reason.trim() !== "" && code.trim().toUpperCase() === person.code
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!ready || remove.isPending) return
    remove.mutate({ personId: person.id, reason, code }, { onSuccess: onClose })
  }
  return (
    <Modal title={label} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-3">
        <p>
          {name} pierde el acceso de inmediato. Tienes 30 días para deshacerlo.
          Después se borran para siempre su cuenta y lo que guardó. La ficha
          oficial de la iglesia se conserva.
        </p>
        <label htmlFor={`${id}-reason`} className="block font-medium">
          Motivo
        </label>
        <textarea
          id={`${id}-reason`}
          autoFocus
          rows={3}
          value={reason}
          maxLength={300}
          aria-describedby={`${id}-help`}
          onChange={(event) => setReason(event.target.value)}
          className={cn(fieldClass, "h-auto py-3")}
        />
        <p id={`${id}-help`} className="text-muted-foreground">
          Solo lo ven quienes pueden suspender cuentas. No escribas detalles
          íntimos.
        </p>
        <label htmlFor={`${id}-code`} className="block font-medium">
          Para confirmar, escribe el código {person.code}
        </label>
        <input
          id={`${id}-code`}
          value={code}
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          onChange={(event) => setCode(event.target.value)}
          className={fieldClass}
        />
        {remove.error && (
          <p role="alert" className="text-destructive">
            {remove.error.message}
          </p>
        )}
        <div className="dialog-actions">
          <Button
            type="submit"
            variant="danger"
            disabled={!ready || remove.isPending}
          >
            {remove.isPending ? "Borrando…" : "Borrar cuenta"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Volver
          </Button>
        </div>
      </form>
    </Modal>
  )
}
