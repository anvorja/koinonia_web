import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { EventList } from "@/features/agenda/components/EventList"
import { useEvents } from "@/features/agenda/hooks/useEvents"

export function AgendaPage() {
  const events = useEvents()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Agenda"
        description="Los próximos encuentros de la iglesia."
      />
      <QueryState
        query={events}
        empty="Todavía no hay encuentros publicados. Cuando la iglesia anuncie uno, lo verás aquí."
      >
        {(items) => <EventList events={items} heading="h2" />}
      </QueryState>
    </div>
  )
}
