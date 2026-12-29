import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  answerVolunteer,
  dismissVolunteer,
} from "@/features/volunteers/api/volunteers"
import type { Volunteer } from "@/features/volunteers/api/volunteers"
import { useVolunteerChange } from "@/features/volunteers/hooks/useVolunteers"
import { dayOf, formatDate } from "@/lib/dates"

export function VolunteerItem({
  serviceId,
  volunteer,
  open,
}: {
  serviceId: string
  volunteer: Volunteer
  /** It still receives people. */
  open: boolean
}) {
  const { accountId, code, message, since, status, cleared } = volunteer
  const name = volunteer.name ?? "Sin nombre"
  const answer = useVolunteerChange(answerVolunteer)
  const dismiss = useVolunteerChange(dismissVolunteer)
  const reply = (accepted: boolean) =>
    answer.mutate({ id: serviceId, accountId, accepted })
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <p className="font-semibold break-words">
          {name}{" "}
          <span className="font-normal text-muted-foreground">
            Código {code}
          </span>
        </p>
        {message && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {message}
          </p>
        )}
        <p className="text-muted-foreground">
          {status === "ASSIGNED" ? "Sirve desde el" : "Se ofreció el"}{" "}
          {formatDate(dayOf(since))}
        </p>
        {!cleared && (
          <p className="max-w-prose font-medium">
            Falta que un pastor autorice a esta persona para esta tarea
            delicada. Ya le avisamos.
          </p>
        )}
      </div>
      {!open ? null : status === "ASKED" ? (
        <>
          <div className="flex flex-wrap gap-3">
            {cleared && (
              <Button
                disabled={answer.isPending}
                aria-label={`Aceptar a ${name}`}
                onClick={() => reply(true)}
              >
                Aceptar
              </Button>
            )}
            <Button
              variant="outline"
              disabled={answer.isPending}
              aria-label={`No aceptar a ${name}`}
              onClick={() => reply(false)}
            >
              No aceptar
            </Button>
          </div>
          <FormResult error={answer.error} />
        </>
      ) : (
        <ConfirmAction
          label="Retirar"
          message={`${name} deja de servir aquí y le avisamos. Si está en el grupo de WhatsApp, retira también a esta persona allí: la aplicación no puede hacerlo.`}
          confirmLabel="Sí, retirar"
          pendingLabel="Guardando…"
          change={dismiss}
          onConfirm={() => dismiss.mutate({ id: serviceId, accountId })}
        />
      )}
    </li>
  )
}
