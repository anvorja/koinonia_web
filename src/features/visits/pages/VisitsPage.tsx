import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  askForVisit,
  finishVisit,
  readAssignedAddress,
  withdrawVisit,
} from "@/features/visits/api/visits"
import type { Visit } from "@/features/visits/api/visits"
import { AddressReader } from "@/features/visits/components/AddressReader"
import {
  useAssignedVisits,
  useOwnVisit,
  useVisitChange,
} from "@/features/visits/hooks/useVisits"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

export function VisitsPage() {
  const { account } = useAuth()
  const assigned = useAssignedVisits((account?.roles.length ?? 0) > 0)
  return (
    <div className="space-y-10">
      <PageHeader title="Visitas" />
      {assigned.error && (
        <ErrorNotice
          error={assigned.error}
          onRetry={() => void assigned.refetch()}
        />
      )}
      {assigned.data && assigned.data.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Personas que vas a visitar</h2>
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {assigned.data.map((visit) => (
              <Assigned key={visit.id} visit={visit} />
            ))}
          </ul>
          <p className="max-w-prose text-muted-foreground">
            Queda registro de cada vez que abres una dirección. No la copies ni
            la compartas.
          </p>
        </section>
      )}
      <Own />
    </div>
  )
}

function Assigned({ visit }: { visit: Visit }) {
  const finish = useVisitChange(finishVisit)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          {visit.name ?? "Sin nombre"}
        </h3>
        <p className="text-muted-foreground">
          Pedida el {formatDate(dayOf(visit.createdAt))}
        </p>
      </div>
      <AddressReader read={() => readAssignedAddress(visit.id)} />
      <div className="flex flex-wrap gap-3">
        <ConfirmAction
          label="Ya la visité"
          message="La visita se cierra y dejas de ver la dirección."
          confirmLabel="Sí, ya la visité"
          pendingLabel="Guardando…"
          change={finish}
          onConfirm={() => finish.mutate(visit.id)}
        />
      </div>
    </li>
  )
}

function Own() {
  const { data, error, refetch } = useOwnVisit()
  const ask = useVisitChange(askForVisit)
  const withdraw = useVisitChange(withdrawVisit)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const { visit } = data
  return (
    <section className="max-w-prose space-y-4">
      <h2 className="text-xl font-semibold">Que la iglesia te visite</h2>
      {visit ? (
        <>
          <p className="font-medium">
            {visit.status === "ASSIGNED"
              ? `Te va a visitar ${visit.visitor ?? "una persona de la iglesia"}. Ve tu dirección hasta que termine la visita.`
              : "Recibimos tu solicitud. Aquí verás quién te va a visitar."}
          </p>
          <ConfirmAction
            label="Ya no la necesito"
            message="Cancelaremos la visita. Puedes pedir otra cuando quieras."
            confirmLabel="Sí, cancelar"
            pendingLabel="Cancelando…"
            change={withdraw}
            onConfirm={() => withdraw.mutate(undefined)}
          />
        </>
      ) : (
        <>
          <p>
            Si estás pasando por una enfermedad, una pérdida o un momento
            difícil, alguien puede ir a verte. No hace falta que escribas el
            motivo.
          </p>
          <p>
            Usamos la dirección que está en{" "}
            <Link
              to="/perfil/datos"
              className="font-semibold text-secondary-foreground underline underline-offset-4"
            >
              Tus datos
            </Link>
            . La ven la oficina y quien vaya a tu casa.
          </p>
          <Button
            disabled={ask.isPending}
            onClick={() => ask.mutate(undefined)}
          >
            {ask.isPending ? "Enviando…" : "Quiero que me visiten"}
          </Button>
          <FormResult error={ask.error} />
          <p className="text-muted-foreground">
            En una emergencia, llama primero al 123.
          </p>
        </>
      )}
    </section>
  )
}
