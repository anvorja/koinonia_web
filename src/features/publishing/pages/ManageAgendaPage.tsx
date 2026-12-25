import { cn } from "cn"
import { CalendarPlus } from "lucide-react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { AgendaEditorOnly } from "@/features/publishing/components/AgendaEditorOnly"
import { DoneNotice } from "@/features/publishing/components/DoneNotice"
import { ManagedEventList } from "@/features/publishing/components/ManagedEventList"
import { useManagedEvents } from "@/features/publishing/hooks/usePublishing"

export function ManageAgendaPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Editar la agenda"
        description="Los próximos encuentros y los borradores. Abre uno para cambiarlo, publicarlo o cancelarlo."
        actions={
          <Link
            to="/administracion/agenda/nuevo"
            className={cn(buttonVariants())}
          >
            <CalendarPlus aria-hidden />
            Crear un encuentro
          </Link>
        }
      />
      <DoneNotice />
      <AgendaEditorOnly>
        <Events />
      </AgendaEditorOnly>
    </div>
  )
}

function Events() {
  return (
    <QueryState
      query={useManagedEvents()}
      empty="La agenda está vacía. Crea el primer encuentro."
    >
      {(events) => <ManagedEventList events={events} />}
    </QueryState>
  )
}
