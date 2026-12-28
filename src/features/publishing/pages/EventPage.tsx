import { cn } from "cn"
import { UsersRound } from "lucide-react"
import { Link, useParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormResult } from "@/components/FormResult"
import {
  cancelEvent,
  deleteEvent,
  publishEvent,
  saveEvent,
} from "@/features/publishing/api/events"
import type { ManagedEvent } from "@/features/publishing/api/events"
import { AgendaEditorOnly } from "@/features/publishing/components/AgendaEditorOnly"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { EventForm } from "@/features/publishing/components/EventForm"
import { guestCount } from "@/features/publishing/guests"
import { useLeaveWith } from "@/features/publishing/hooks/useDoneNotice"
import {
  useEventChange,
  useManagedEvents,
} from "@/features/publishing/hooks/usePublishing"
import { churchTime, formatDay, formatTime } from "@/lib/dates"

export function EventPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Encuentro" />
      <AgendaEditorOnly>
        <Found />
      </AgendaEditorOnly>
    </div>
  )
}

function Found() {
  const { id } = useParams()
  const events = useManagedEvents()
  return (
    <QueryState query={events} empty="No encontramos ese encuentro.">
      {(items) => {
        const event = items.find((item) => item.id === id)
        if (!event) return <p>No encontramos ese encuentro, o ya terminó.</p>
        return event.status === "CANCELLED" ? (
          <Cancelled event={event} />
        ) : (
          <Edit event={event} />
        )
      }}
    </QueryState>
  )
}

function Edit({ event }: { event: ManagedEvent }) {
  const save = useEventChange(saveEvent)
  const cancel = useEventChange(cancelEvent)
  const remove = useEventChange(deleteEvent)
  const leave = useLeaveWith("/administracion/agenda")
  return (
    <div className="space-y-10">
      <GuestsLink event={event} />
      <EventForm
        event={event}
        pending={save.isPending}
        error={save.error}
        onEdit={save.reset}
        onCancel={() => leave()}
        onSubmit={(draft, publish) =>
          save.mutate(
            { target: event, draft, publish },
            {
              onSuccess: () =>
                leave(
                  publish
                    ? "El encuentro ya está en la agenda."
                    : "Guardamos los cambios."
                ),
            }
          )
        }
      />
      <section className="max-w-3xl border-t pt-6">
        {event.status === "PUBLISHED" ? (
          <ConfirmAction
            label="Cancelar el encuentro"
            message="Seguirá en la agenda con el aviso «Cancelado», para que se entere quien pensaba ir. Puedes publicarlo de nuevo."
            confirmLabel="Sí, cancelarlo"
            pendingLabel="Cancelando…"
            change={cancel}
            onConfirm={() =>
              cancel.mutate(event, {
                onSuccess: () =>
                  leave("Cancelamos el encuentro. La agenda ya lo avisa."),
              })
            }
          />
        ) : (
          <ConfirmAction
            label="Borrar el borrador"
            message="Se borra y no se puede recuperar. Nadie más lo había visto."
            confirmLabel="Sí, borrarlo"
            pendingLabel="Borrando…"
            change={remove}
            onConfirm={() =>
              remove.mutate(event, {
                onSuccess: () => leave("Borramos el borrador."),
              })
            }
          />
        )}
      </section>
    </div>
  )
}

function GuestsLink({ event }: { event: ManagedEvent }) {
  if (!event.signUp && event.signedUp === 0) return null
  return (
    <div className="flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-panel bg-secondary p-5">
      <p className="font-semibold">{guestCount(event)}</p>
      <Link
        to={`/administracion/agenda/${event.id}/inscritos`}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        <UsersRound aria-hidden />
        Ver inscritos
      </Link>
    </div>
  )
}

function Cancelled({ event }: { event: ManagedEvent }) {
  const publish = useEventChange(publishEvent)
  const leave = useLeaveWith("/administracion/agenda")
  const starts = churchTime(event.startsAt)
  return (
    <div className="max-w-3xl space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold break-words">{event.title}</h2>
        <p>
          {formatDay(starts)}, {formatTime(starts)}
          {event.place && `, ${event.place}`}
        </p>
      </div>
      <p className="max-w-prose">
        Está cancelado y la agenda lo avisa. Si al final sí se hace, publícalo
        de nuevo.
      </p>
      <GuestsLink event={event} />
      <FormResult error={publish.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="go"
          disabled={publish.isPending}
          onClick={() =>
            publish.mutate(event, {
              onSuccess: () => leave("El encuentro ya está en la agenda."),
            })
          }
        >
          {publish.isPending ? "Publicando…" : "Publicar de nuevo"}
        </Button>
        <Button variant="ghost" onClick={() => leave()}>
          Volver
        </Button>
      </div>
    </div>
  )
}
