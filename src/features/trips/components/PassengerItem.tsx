import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { answerPassenger, dismissPassenger } from "@/features/trips/api/trips"
import type { Passenger } from "@/features/trips/api/trips"
import { useTripChange } from "@/features/trips/hooks/useTrips"
import { countPlaces } from "@/features/trips/labels"

export function PassengerItem({
  tripId,
  passenger,
  open,
}: {
  tripId: string
  passenger: Passenger
  open: boolean
}) {
  const { accountId, code, places, status, message, phone } = passenger
  const name = passenger.name ?? "Sin nombre"
  const answer = useTripChange(answerPassenger)
  const dismiss = useTripChange(dismissPassenger)
  const reply = (accepted: boolean) =>
    answer.mutate({ id: tripId, accountId, accepted })
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <p className="font-semibold break-words">
          {name}{" "}
          <span className="font-normal text-muted-foreground">
            Código {code}
          </span>
        </p>
        <p className="font-medium">
          {status === "CONFIRMED" ? "Va con" : "Pide"} {countPlaces(places)}
        </p>
        {message && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {message}
          </p>
        )}
        {phone && (
          <p>
            Teléfono:{" "}
            <a href={`tel:${phone}`} className="underline underline-offset-4">
              {phone}
            </a>
          </p>
        )}
      </div>
      {!open ? null : status === "ASKED" ? (
        <>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={answer.isPending}
              aria-label={`Confirmar a ${name}`}
              onClick={() => reply(true)}
            >
              Confirmar
            </Button>
            <Button
              variant="outline"
              disabled={answer.isPending}
              aria-label={`No hay cupo para ${name}`}
              onClick={() => reply(false)}
            >
              No hay cupo
            </Button>
          </div>
          <FormResult error={answer.error} />
        </>
      ) : (
        <ConfirmAction
          label="Quitar del viaje"
          message={`${name} deja de ver el punto de encuentro y le avisamos. Si está en el grupo de WhatsApp, retira también a esta persona allí: la aplicación no puede hacerlo.`}
          confirmLabel="Sí, quitar"
          pendingLabel="Guardando…"
          change={dismiss}
          onConfirm={() => dismiss.mutate({ id: tripId, accountId })}
        />
      )}
    </li>
  )
}
