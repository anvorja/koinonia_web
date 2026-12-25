import { cn } from "cn"
import { FileSpreadsheet, UserPlus } from "lucide-react"
import { Link } from "react-router"
import { Block } from "@/components/Block"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { useOpenRequests } from "@/features/people/hooks/usePeopleData"
import { requestLabels } from "@/features/people/labels"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { RecentImports } from "@/features/records/components/RecentImports"
import { WaitingList } from "@/features/verification/components/WaitingList"
import { dayOf, formatDate } from "@/lib/dates"

export function OfficePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Panel"
        description="Lo que espera una respuesta de la iglesia."
        actions={
          <>
            <Link
              to="/administracion/fichas/nueva"
              className={cn(buttonVariants())}
            >
              <UserPlus aria-hidden />
              Registrar una persona
            </Link>
            <Link
              to="/administracion/importar"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <FileSpreadsheet aria-hidden />
              Importar desde Excel
            </Link>
          </>
        }
      />
      <OfficeOnly>
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="space-y-8">
            <Block
              title="Verificaciones"
              more={{
                to: "/administracion/verificaciones",
                label: "Ver todas",
              }}
            >
              <WaitingList limit={5} />
            </Block>
            <Requests />
          </div>
          <div className="space-y-8">
            <Block title="Últimas importaciones">
              <RecentImports limit={3} />
            </Block>
          </div>
        </div>
      </OfficeOnly>
    </div>
  )
}

function Requests() {
  const requests = useOpenRequests()
  return (
    <Block
      title="Solicitudes sobre datos"
      more={{ to: "/administracion/solicitudes", label: "Responder" }}
    >
      <QueryState query={requests} empty="No hay solicitudes pendientes.">
        {(items) => (
          <ul className="divide-y rounded-2xl bg-card px-5">
            {items.slice(0, 5).map((request) => (
              <li
                key={request.id}
                className="gap-x-6 gap-y-1 py-4 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)_auto]"
              >
                <div className="min-w-0">
                  <p className="font-semibold break-words">
                    {request.displayName ?? "Sin nombre"}
                  </p>
                  <p className="text-muted-foreground">
                    {requestLabels[request.kind]}
                  </p>
                </div>
                <p className="line-clamp-2 break-words">{request.message}</p>
                <p className="text-muted-foreground">
                  {formatDate(dayOf(request.createdAt))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
    </Block>
  )
}
