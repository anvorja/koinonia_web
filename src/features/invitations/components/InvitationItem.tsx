import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"
import { cancelInvitation } from "@/features/invitations/api/invitations"
import type { Invitation } from "@/features/invitations/api/invitations"
import { useInvitationChange } from "@/features/invitations/hooks/useInvitations"
import { dayOf, formatDate } from "@/lib/dates"

function describe({ status, expiresAt, usedBy }: Invitation) {
  const day = formatDate(dayOf(expiresAt))
  switch (status) {
    case "PENDING":
      return `Pendiente. Vence el ${day}.`
    case "USED":
      return `La usó ${usedBy?.displayName ?? "alguien sin nombre"}, código ${usedBy?.code}.`
    case "EXPIRED":
      return `Venció el ${day}.`
    case "CANCELLED":
      return "Cancelada."
  }
}

export function InvitationItem({ invitation }: { invitation: Invitation }) {
  const [confirming, setConfirming] = useState(false)
  const cancel = useInvitationChange(cancelInvitation)
  const pending = invitation.status === "PENDING"
  const label = `Cancelar la invitación de ${invitation.invitee}`
  return (
    <li className="space-y-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold break-words">
            {invitation.invitee}
          </h3>
          <p className="text-muted-foreground">{describe(invitation)}</p>
          <p className="text-muted-foreground">
            Invitó {invitation.createdBy.displayName ?? "alguien sin nombre"}.
          </p>
        </div>
        {pending && !confirming && (
          <Button
            variant="ghost"
            className="-mx-5"
            aria-label={label}
            onClick={() => setConfirming(true)}
          >
            Cancelar
          </Button>
        )}
      </div>
      {pending && confirming && (
        <ConfirmPanel
          label={label}
          message="El enlace y el código dejarán de servir."
          confirmLabel="Cancelar invitación"
          pendingLabel="Cancelando…"
          pending={cancel.isPending}
          onConfirm={() => cancel.mutate(invitation.id)}
          onCancel={() => setConfirming(false)}
        />
      )}
      {cancel.error && (
        <p role="alert" className="text-destructive">
          {cancel.error.message}
        </p>
      )}
    </li>
  )
}
