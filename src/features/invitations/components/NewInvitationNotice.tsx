import { useMutation } from "@tanstack/react-query"
import { Copy } from "lucide-react"
import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import type { NewInvitation } from "@/features/invitations/api/invitations"
import { invitationLink } from "@/features/invitations/pendingCode"
import { formatDate, dayOf } from "@/lib/dates"

export function NewInvitationNotice({
  invitation,
  onDone,
}: {
  invitation: NewInvitation
  onDone: () => void
}) {
  const link = invitationLink(invitation.code)
  const copy = useMutation({
    mutationFn: () => navigator.clipboard.writeText(link),
  })
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])

  return (
    <div className="max-w-xl space-y-4 rounded-panel bg-secondary p-6">
      <h3
        ref={heading}
        tabIndex={-1}
        className="text-lg font-semibold break-words outline-none"
      >
        Invitación para {invitation.invitee}
      </h3>
      <p>
        Envíala solo a esa persona. Sirve una vez, hasta el{" "}
        {formatDate(dayOf(invitation.expiresAt))}. Por seguridad no la
        volveremos a mostrar.
      </p>
      <dl className="space-y-3">
        <div>
          <dt className="font-medium">Enlace</dt>
          <dd className="break-all">{link}</dd>
        </div>
        <div>
          <dt className="font-medium">Código para escribir en la app</dt>
          <dd className="tabular-nums">{invitation.code}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => copy.mutate()}>
          <Copy aria-hidden />
          Copiar enlace
        </Button>
        <Button variant="outline" onClick={onDone}>
          Ya la envié
        </Button>
      </div>
      <p role="status" className="font-medium">
        {copy.isSuccess && "Enlace copiado"}
        {copy.isError && "No pudimos copiarlo. Selecciona el enlace."}
      </p>
    </div>
  )
}
