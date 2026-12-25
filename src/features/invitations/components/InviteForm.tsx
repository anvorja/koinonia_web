import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { createInvitation } from "@/features/invitations/api/invitations"
import { NewInvitationNotice } from "@/features/invitations/components/NewInvitationNotice"
import { useInvitationChange } from "@/features/invitations/hooks/useInvitations"
import { ApiError } from "@/lib/api"

export function InviteForm() {
  const id = useId()
  const [invitee, setInvitee] = useState("")
  const create = useInvitationChange(createInvitation)

  if (create.data) {
    return (
      <NewInvitationNotice
        invitation={create.data}
        onDone={() => {
          setInvitee("")
          create.reset()
        }}
      />
    )
  }

  const error = create.error
    ? (create.error instanceof ApiError && create.error.details.invitee) ||
      create.error.message
    : null
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!create.isPending) create.mutate(invitee)
  }
  return (
    <form onSubmit={save} noValidate className="max-w-md space-y-3">
      <label htmlFor={id} className="block font-medium">
        ¿Para quién es?
      </label>
      <input
        id={id}
        value={invitee}
        maxLength={120}
        autoComplete="off"
        enterKeyHint="done"
        aria-invalid={error !== null}
        aria-describedby={`${id}-help`}
        onChange={(event) => {
          setInvitee(event.target.value)
          if (error) create.reset()
        }}
        className={fieldClass}
      />
      <p
        id={`${id}-help`}
        role={error ? "alert" : undefined}
        className={error ? "text-destructive" : "text-muted-foreground"}
      >
        {error ??
          "Nombre y apellido. Invita solo a alguien que la iglesia ya conoce: quien la use verá lo que es de la comunidad."}
      </p>
      <Button type="submit" disabled={create.isPending}>
        {create.isPending ? "Creando…" : "Crear invitación"}
      </Button>
    </form>
  )
}
