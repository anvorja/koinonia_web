import { useState } from "react"
import type { FormEvent } from "react"
import { useParams } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice, QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import {
  changeClosedZones,
  closeEmergency,
} from "@/features/emergency/api/emergency"
import type {
  EmergencyBoard,
  LedEmergency,
} from "@/features/emergency/api/emergency"
import { Bulletins } from "@/features/emergency/components/Bulletins"
import { PublishForm } from "@/features/emergency/components/PublishForm"
import { RequestItem } from "@/features/emergency/components/RequestItem"
import { Team } from "@/features/emergency/components/Team"
import {
  useEmergencyBoard,
  useEmergencyChange,
} from "@/features/emergency/hooks/useEmergency"
import { countPeople, listAids } from "@/features/emergency/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function EmergencyBoardPage() {
  const { id = "" } = useParams()
  const { data, error, refetch } = useEmergencyBoard(id)
  if (data) return <Board board={data} />
  return (
    <div className="space-y-8">
      <PageHeader title="Dirigir una emergencia" />
      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <p role="status">Cargando…</p>
      )}
    </div>
  )
}

function Board({ board }: { board: EmergencyBoard }) {
  const { emergency, requests, offers } = board
  const open = emergency.closedAt === null
  const waiting = requests.filter(({ helped }) => !helped).length
  return (
    <div className="space-y-10">
      <PageHeader
        title={emergency.title}
        description={
          open
            ? "No compartas quién pidió ayuda ni dónde está. En peligro, llama al 123."
            : "Esta emergencia ya está cerrada."
        }
        actions={open && <Close emergency={emergency} />}
      />
      <p className="max-w-prose text-lg">
        {waiting === 1
          ? "1 persona espera ayuda"
          : `${waiting} personas esperan ayuda`}
        , {board.well} {board.well === 1 ? "dijo" : "dijeron"} que está
        {board.well === 1 ? "" : "n"} bien. Entre todos son{" "}
        {countPeople(board.people)}.
      </p>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Necesitan ayuda</h2>
        <QueryState
          query={{
            data: [...requests].sort(
              (one, other) => Number(one.helped) - Number(other.helped)
            ),
            error: null,
            refetch: () => undefined,
          }}
          empty="Nadie ha pedido ayuda."
        >
          {(items) => (
            <ul className="max-w-3xl divide-y panel px-5">
              {items.map((request) => (
                <RequestItem
                  key={request.accountId}
                  id={emergency.id}
                  request={request}
                  helpers={board.helpers}
                  closedZones={emergency.closedZones}
                  open={open}
                />
              ))}
            </ul>
          )}
        </QueryState>
      </section>
      {offers.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Ofrecen ayuda</h2>
          <ul className="max-w-3xl divide-y panel px-5">
            {offers.map(({ accountId, name, aids, details }) => (
              <li key={accountId} className="space-y-1 py-4">
                <p className="font-medium break-words">{name}</p>
                <p>{listAids(aids)}</p>
                {details && <p className="break-words">«{details}»</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <Messages board={board} open={open} />
      <Zones emergency={emergency} open={open} />
      {open && board.pastor && <Team board={board} />}
    </div>
  )
}

function Close({ emergency }: { emergency: LedEmergency }) {
  const close = useEmergencyChange(closeEmergency)
  return (
    <ConfirmAction
      label="Cerrar la emergencia"
      message="Se cancelan las salidas pendientes. Queda un resumen con cantidades y a los 30 días se borra lo que escribieron las personas. No se puede volver a abrir."
      confirmLabel="Sí, cerrarla"
      pendingLabel="Cerrando…"
      change={close}
      onConfirm={() => close.mutate(emergency)}
    />
  )
}

function Messages({ board, open }: { board: EmergencyBoard; open: boolean }) {
  const [writing, setWriting] = useState(false)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Mensajes para la comunidad</h2>
      {writing ? (
        <PublishForm
          id={board.emergency.id}
          onClose={() => setWriting(false)}
        />
      ) : (
        open && (
          <Button variant="outline" onClick={() => setWriting(true)}>
            Publicar un mensaje
          </Button>
        )
      )}
      <Bulletins bulletins={board.bulletins} />
    </section>
  )
}

function Zones({
  emergency,
  open,
}: {
  emergency: LedEmergency
  open: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [zones, setZones] = useState("")
  const save = useEmergencyChange(changeClosedZones)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const { id, version } = emergency
    if (!save.isPending)
      save.mutate(
        { id, version, closedZones: zones },
        { onSuccess: () => setEditing(false) }
      )
  }
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Zonas cerradas</h2>
      {editing ? (
        <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
          <LabeledTextarea
            label="Lugares a donde nadie debe entrar"
            help="Las ve toda la comunidad. Avisamos a quienes ya van a ayudar."
            rows={3}
            maxLength={300}
            value={zones}
            onChange={(event) => {
              setZones(event.target.value)
              save.reset()
            }}
          />
          <FormResult error={save.error} />
          <FormActions
            label="Guardar"
            disabled={save.isPending}
            onClose={() => setEditing(false)}
          />
        </form>
      ) : (
        <>
          <p className="max-w-prose break-words">
            {emergency.closedZones ?? "No hay ninguna."}
          </p>
          {open && (
            <Button
              variant="outline"
              onClick={() => {
                setZones(emergency.closedZones ?? "")
                setEditing(true)
              }}
            >
              Cambiar las zonas cerradas
            </Button>
          )}
        </>
      )}
    </section>
  )
}
