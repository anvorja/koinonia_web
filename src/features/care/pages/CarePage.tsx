import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import {
  answerCareVisit,
  finishCareVisit,
  leaveCareVisit,
  readCareAddress,
  withdrawCare,
} from "@/features/care/api/care"
import type { AssignedCare, CareVisit, OwnCare } from "@/features/care/api/care"
import { AskCare, CareForm } from "@/features/care/components/AskCare"
import { ReportIncident } from "@/features/care/components/ReportIncident"
import {
  useAssignedCare,
  useCareChange,
  useOwnCare,
} from "@/features/care/hooks/useCare"
import { listHelp, listNames, whenOf } from "@/features/care/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { AddressReader } from "@/features/visits/components/AddressReader"
import { today } from "@/lib/dates"

export function CarePage() {
  const assigned = useAssignedCare()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Acompañamiento en casa"
        description="Para quien necesita compañía o ayuda en su casa más de una vez. Tú decides quién entra y cuándo."
      />
      {assigned.error && (
        <ErrorNotice
          error={assigned.error}
          onRetry={() => void assigned.refetch()}
        />
      )}
      {assigned.data && assigned.data.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Visitas que vas a hacer</h2>
          <ul className="max-w-3xl divide-y panel px-5">
            {assigned.data.map((each) => (
              <Going key={each.visit.id} assigned={each} />
            ))}
          </ul>
          <p className="max-w-prose text-muted-foreground">
            Queda registro de cada vez que abres una dirección. No la copies ni
            la compartas, y no escribas diagnósticos en ninguna parte.
          </p>
        </section>
      )}
      <Own />
    </div>
  )
}

function Going({ assigned }: { assigned: AssignedCare }) {
  const { visit } = assigned
  const finish = useCareChange(finishCareVisit)
  const leave = useCareChange(leaveCareVisit)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          {assigned.name ?? "Sin nombre"}
        </h3>
        <p className="font-medium">
          {visit.status === "DONE" && "Ya fueron: "}
          {whenOf(visit)}
        </p>
        <p>Ayuda: {listHelp(assigned.help)}</p>
        <p>Van: {listNames(visit.companions)}</p>
        {assigned.responsible && <p>Responsable: {assigned.responsible}</p>}
      </div>
      {visit.status === "ACCEPTED" && (
        <>
          {assigned.showsAddress && (
            <AddressReader read={() => readCareAddress(visit.id)} />
          )}
          <div className="flex flex-wrap gap-3">
            {visit.day <= today() && (
              <ConfirmAction
                label="Ya fuimos"
                danger={false}
                message="La visita se cierra y dejan de ver la dirección."
                confirmLabel="Sí, ya fuimos"
                pendingLabel="Guardando…"
                change={finish}
                onConfirm={() => finish.mutate(visit.id)}
              />
            )}
            <ConfirmAction
              label="No puedo ir"
              message="La visita se cancela para todos, porque la persona aceptó a quienes iban. Avisamos a quien es responsable para que proponga otra."
              confirmLabel="Sí, cancelar la visita"
              pendingLabel="Cancelando…"
              change={leave}
              onConfirm={() => leave.mutate(visit.id)}
            />
          </div>
        </>
      )}
      <ReportIncident caseId={assigned.caseId} people={assigned.people} />
    </li>
  )
}

function Own() {
  const { data, error, refetch } = useOwnCare()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (data === undefined) return <p role="status">Cargando…</p>
  if (data) return <Asked care={data} />
  return (
    <section className="max-w-prose space-y-4">
      <h2 className="text-xl font-semibold">Pedir que te acompañen</h2>
      <p>
        Una persona responsable de la iglesia revisa tu caso y te propone una
        visita. Antes de aceptar ves quiénes van. La primera vez siempre van dos
        personas o más.
      </p>
      <AskCare />
      <p className="text-muted-foreground">
        En una emergencia, llama primero al 123.
      </p>
    </section>
  )
}

function Asked({ care }: { care: OwnCare }) {
  const [changing, setChanging] = useState(false)
  const withdraw = useCareChange(withdrawCare)
  return (
    <section className="max-w-3xl space-y-6 panel p-5">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold break-words">
          {care.status === "WAITING"
            ? "Ya recibimos tu solicitud"
            : `Tu caso lo lleva ${care.responsible ?? "una persona del equipo"}`}
        </h2>
        {care.status === "WAITING" && (
          <p>Te avisamos cuando alguien se haga responsable.</p>
        )}
        {!changing && (
          <p>
            <span className="font-medium">Pediste:</span> {listHelp(care.help)}
          </p>
        )}
      </div>
      {care.visit ? (
        <Proposal visit={care.visit} />
      ) : (
        care.status === "ACTIVE" && (
          <p>Cuando te propongan una visita, la verás aquí.</p>
        )
      )}
      {changing ? (
        <CareForm initial={care.help} onClose={() => setChanging(false)} />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setChanging(true)}>
            Cambiar lo que pedí
          </Button>
          <ConfirmAction
            label="Ya no lo necesito"
            message="Cerramos tu caso. Si hay una visita pendiente, se cancela. Puedes volver a pedirlo cuando quieras."
            confirmLabel="Sí, cerrarlo"
            pendingLabel="Cerrando…"
            change={withdraw}
            onConfirm={() => withdraw.mutate(undefined)}
          />
        </div>
      )}
      <ReportIncident caseId={care.id} people={care.people} />
    </section>
  )
}

function Proposal({ visit }: { visit: CareVisit }) {
  const answer = useCareChange(answerCareVisit)
  const accepted = visit.status === "ACCEPTED"
  return (
    <div className="space-y-3 rounded-panel bg-secondary p-5 text-secondary-foreground">
      <h3 className="text-lg font-semibold">
        {accepted ? "Tu próxima visita" : "Te proponen una visita"}
      </h3>
      <p className="font-medium">{whenOf(visit)}</p>
      <p className="break-words">Van: {listNames(visit.companions)}</p>
      <p>
        {accepted
          ? "Ya pueden ver tu dirección, hasta que termine la visita."
          : "Si aceptas, solo quienes van verán tu dirección, hasta que termine la visita."}
      </p>
      {!accepted && <FormResult error={answer.error} />}
      <div className="flex flex-wrap gap-3">
        {!accepted && (
          <>
            <Button
              variant="go"
              disabled={answer.isPending}
              onClick={() => answer.mutate({ id: visit.id, accepted: true })}
            >
              Aceptar la visita
            </Button>
            <Button
              variant="outline"
              disabled={answer.isPending}
              onClick={() => answer.mutate({ id: visit.id, accepted: false })}
            >
              No, gracias
            </Button>
          </>
        )}
        {accepted && (
          <ConfirmAction
            label="Cancelar esta visita"
            message="Avisamos a quienes iban y dejan de ver tu dirección. Tu caso sigue abierto."
            confirmLabel="Sí, cancelarla"
            pendingLabel="Cancelando…"
            change={answer}
            onConfirm={() => answer.mutate({ id: visit.id, accepted: false })}
          />
        )}
      </div>
    </div>
  )
}
