import { useState } from "react"
import { cn } from "cn"
import { Link } from "react-router"
import { Button, buttonVariants } from "@/components/ui/button"
import { WhatsAppGroup } from "@/components/WhatsAppGroup"
import {
  leaveGroup,
  stopHosting,
  withdrawGroup,
} from "@/features/groups/api/groups"
import type { OwnGroup } from "@/features/groups/api/groups"
import { ChatForm } from "@/features/groups/components/ChatForm"
import { GroupForm } from "@/features/groups/components/GroupForm"
import { HostAnswer } from "@/features/groups/components/HostAnswer"
import { MoveForm } from "@/features/groups/components/MoveForm"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import {
  describeLeaders,
  describeSpots,
  describeState,
  describeWhen,
} from "@/features/groups/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"

export function OwnGroupItem({ group }: { group: OwnGroup }) {
  const [open, setOpen] = useState<"details" | "home" | "chat" | null>(null)
  const { id, state, hosting, hostAgreed } = group
  const note = group.pausedWhy ?? group.note
  const close = () => setOpen(null)
  if (open === "details") {
    return (
      <li className="py-5">
        <GroupForm group={group} onClose={close} />
      </li>
    )
  }
  const official = state === "OFFICIAL"
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{group.name}</h2>
        <p className="font-medium">
          {describeState(group)}
          {note && `: ${note}`}
        </p>
        <p>
          {group.zone}. {describeWhen(group)}
        </p>
        {group.place && (
          <p className="break-words">
            Dirección: <span className="font-semibold">{group.place}</span>
          </p>
        )}
        {group.host && !hosting && (
          <p>
            En casa de {group.host}
            {!hostAgreed && ", que todavía no confirma"}
          </p>
        )}
        {official && !group.host && !hosting && group.leading && (
          <p>Todavía no hay una casa donde reunirse.</p>
        )}
        {group.waiting > 0 && (
          <p className="font-medium">
            {group.waiting === 1
              ? "1 persona espera tu respuesta"
              : `${group.waiting} personas esperan tu respuesta`}
          </p>
        )}
        {official && !group.paused && (
          <p className="text-muted-foreground">
            {describeLeaders(group.leaders)}. {describeSpots(group.spots)}
          </p>
        )}
      </div>
      {hosting && !hostAgreed && state !== "REJECTED" && <HostAnswer id={id} />}
      {group.chat && open !== "chat" && (
        <WhatsAppGroup link={group.chat} name={group.name} />
      )}
      {open === "home" ? (
        <MoveForm group={group} onClose={close} />
      ) : open === "chat" ? (
        <ChatForm group={group} onClose={close} />
      ) : (
        <Actions group={group} onOpen={setOpen} />
      )}
    </li>
  )
}

function Actions({
  group,
  onOpen,
}: {
  group: OwnGroup
  onOpen: (form: "details" | "home" | "chat") => void
}) {
  const { id, state, status, waiting } = group
  const leave = useGroupChange(leaveGroup)
  const unhost = useGroupChange(stopHosting)
  const withdraw = useGroupChange(withdrawGroup)
  const official = state === "OFFICIAL"
  const meets =
    official &&
    !group.paused &&
    (group.leading || status === "IN" || (group.hosting && group.hostAgreed))
  const inCharge = official ? group.leading : group.proposed
  return (
    <div className="flex flex-wrap gap-3 empty:hidden">
      {meets && (
        <Link
          to={`/grupos/${id}/reuniones`}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Reuniones
        </Link>
      )}
      {group.leading && (
        <Link
          to={`/grupos/${id}/personas`}
          className={cn(
            buttonVariants({ variant: waiting > 0 ? "default" : "outline" })
          )}
        >
          Personas del grupo
        </Link>
      )}
      {inCharge && state !== "REJECTED" && (
        <>
          <Button variant="outline" onClick={() => onOpen("details")}>
            Cambiar
          </Button>
          <Button variant="outline" onClick={() => onOpen("home")}>
            Cambiar la casa
          </Button>
          {official && (
            <Button variant="outline" onClick={() => onOpen("chat")}>
              Grupo de WhatsApp
            </Button>
          )}
        </>
      )}
      {group.hosting && group.hostAgreed && state !== "REJECTED" && (
        <ConfirmAction
          label="Dejar de recibirlo"
          message="Tu dirección se borra ahora, y el líder tendrá que buscar otra casa."
          confirmLabel="Sí, dejar de recibirlo"
          pendingLabel="Guardando…"
          change={unhost}
          onConfirm={() => unhost.mutate(id)}
        />
      )}
      {!official && group.proposed && (
        <ConfirmAction
          label="Retirar la propuesta"
          message="La borramos ahora y para siempre, con la dirección."
          confirmLabel="Sí, retirarla"
          pendingLabel="Borrando…"
          change={withdraw}
          onConfirm={() => withdraw.mutate(id)}
        />
      )}
      {(status === "IN" || status === "ASKED") && (
        <ConfirmAction
          label={status === "IN" ? "Salir del grupo" : "Retirar mi solicitud"}
          message={
            status === "IN"
              ? "Dejas de ver la dirección. Para volver, tendrás que pedir ingreso otra vez."
              : "El líder deja de verla. Puedes volver a pedir ingreso cuando quieras."
          }
          confirmLabel={status === "IN" ? "Sí, salir" : "Sí, retirarla"}
          pendingLabel="Guardando…"
          change={leave}
          onConfirm={() => leave.mutate(id)}
        />
      )}
    </div>
  )
}
