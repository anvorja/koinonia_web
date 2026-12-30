import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Modal } from "@/components/Modal"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { removeAuthenticator } from "@/features/roles/api/roles"
import type { Person } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"

/** For who lost the phone with the authenticator app. */
export function PersonAuthenticator({ person }: { person: Person }) {
  const [open, setOpen] = useState(false)
  const label = `Quitar la app de autenticación de ${person.displayName ?? "esta persona"}`
  return (
    <>
      <Button variant="ghost" aria-label={label} onClick={() => setOpen(true)}>
        Quitar app de autenticación
      </Button>
      {open && (
        <RemoveForm {...{ person, label }} onClose={() => setOpen(false)} />
      )}
    </>
  )
}

function RemoveForm({
  person,
  label,
  onClose,
}: {
  person: Person
  label: string
  onClose: () => void
}) {
  const id = useId()
  const [code, setCode] = useState("")
  const remove = useRoleChange(removeAuthenticator)
  const ready = code.trim().toUpperCase() === person.code
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!ready || remove.isPending) return
    remove.mutate({ personId: person.id, code }, { onSuccess: onClose })
  }
  return (
    <Modal title={label} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-3">
        <p>
          Hazlo solo si perdió el celular y comprobaste en persona quién es. Un
          correo o un mensaje no bastan.
        </p>
        <p>
          Se cierran sus sesiones y podrá ingresar solo con su contraseña. Le
          llega un aviso y queda registrado que lo hiciste tú.
        </p>
        <label htmlFor={`${id}-code`} className="block font-medium">
          Para confirmar, escribe el código {person.code}
        </label>
        <input
          id={`${id}-code`}
          autoFocus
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
            {remove.isPending ? "Quitando…" : "Quitar app"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Volver
          </Button>
        </div>
      </form>
    </Modal>
  )
}
