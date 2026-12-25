import { PageHeader } from "@/components/PageHeader"
import { createEvents } from "@/features/publishing/api/events"
import { AgendaEditorOnly } from "@/features/publishing/components/AgendaEditorOnly"
import { EventForm } from "@/features/publishing/components/EventForm"
import { useLeaveWith } from "@/features/publishing/hooks/useDoneNotice"
import { useEventChange } from "@/features/publishing/hooks/usePublishing"

export function NewEventPage() {
  const create = useEventChange(createEvents)
  const leave = useLeaveWith("/administracion/agenda")
  return (
    <div className="space-y-8">
      <PageHeader title="Crear un encuentro" />
      <AgendaEditorOnly>
        <EventForm
          pending={create.isPending}
          error={create.error}
          onEdit={create.reset}
          onCancel={() => leave()}
          onSubmit={(draft, publish, weeks) =>
            create.mutate(
              { ...draft, weeks, publish },
              {
                onSuccess: (made) =>
                  leave(
                    publish
                      ? made.length > 1
                        ? `Publicamos ${made.length} encuentros en la agenda.`
                        : "El encuentro ya está en la agenda."
                      : "Guardamos el borrador. Nadie más lo ve hasta que lo publiques."
                  ),
              }
            )
          }
        />
      </AgendaEditorOnly>
    </div>
  )
}
