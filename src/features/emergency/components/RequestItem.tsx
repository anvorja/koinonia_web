import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { FormActions } from "@/features/care/components/FormActions"
import { callOff, sendHelpers } from "@/features/emergency/api/emergency"
import type { Helper, HelpRequest } from "@/features/emergency/api/emergency"
import { useEmergencyChange } from "@/features/emergency/hooks/useEmergency"
import { countPeople, listNeeds } from "@/features/emergency/labels"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { formatDay, formatTime } from "@/lib/dates"

export function RequestItem({
  id,
  request,
  helpers,
  closedZones,
  open,
}: {
  /** Of the emergency. */
  id: string
  request: HelpRequest
  helpers: Helper[]
  closedZones: string | null
  open: boolean
}) {
  const [sending, setSending] = useState(false)
  const cancel = useEmergencyChange(callOff)
  const { name, sent } = request
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">{name}</h3>
        <p>
          {listNeeds(request.needs)}, para {countPeople(request.people)}
        </p>
        <p className="break-words">
          {request.place ?? "No escribió dónde está."}
        </p>
        {request.note && <p className="break-words">«{request.note}»</p>}
        <p className="text-muted-foreground">
          {formatDay(request.at)}, {formatTime(request.at)}
        </p>
        {request.helped && <p className="font-medium">Ya recibió ayuda</p>}
        {sent && (
          <p className="font-medium break-words">
            {sent.going ? "Van en camino: " : "Falta que acepten: "}
            {sent.helpers
              .filter(({ accepted }) => sent.going || !accepted)
              .map((each) => each.name)
              .join(", ")}
          </p>
        )}
      </div>
      {open && sent && (
        <ConfirmAction
          label="Cancelar la salida"
          message="Avisamos a quienes iban. Después puedes enviar a otras personas."
          confirmLabel="Sí, cancelarla"
          pendingLabel="Cancelando…"
          change={cancel}
          onConfirm={() => cancel.mutate({ id, taskId: sent.id })}
        />
      )}
      {open &&
        !sent &&
        !request.helped &&
        (sending ? (
          <SendForm
            id={id}
            request={request}
            helpers={helpers}
            closedZones={closedZones}
            onClose={() => setSending(false)}
          />
        ) : (
          <Button
            aria-label={`Enviar personas a ${name}`}
            onClick={() => setSending(true)}
          >
            Enviar personas
          </Button>
        ))}
    </li>
  )
}

function SendForm({
  id,
  request: { accountId, name },
  helpers,
  closedZones,
  onClose,
}: {
  id: string
  request: HelpRequest
  helpers: Helper[]
  closedZones: string | null
  onClose: () => void
}) {
  const [chosen, setChosen] = useState<string[]>([])
  const [safe, setSafe] = useState(false)
  const send = useEmergencyChange(sendHelpers)
  const others = helpers.filter((each) => each.id !== accountId)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!send.isPending)
      send.mutate(
        { id, accountId, helpers: chosen, safe },
        { onSuccess: onClose }
      )
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => send.reset()}
      noValidate
      aria-label={`Enviar personas a ${name}`}
      className="max-w-xl space-y-5"
    >
      <fieldset className="space-y-1">
        <legend className="font-medium">Quiénes van</legend>
        <p className="text-muted-foreground">
          Entre dos y seis personas. Nadie va solo.
        </p>
        {others.length < 2 && (
          <p>
            Faltan personas autorizadas. Un pastor las autoriza en «Tareas
            delicadas», con «Ir a ayudar en emergencias».
          </p>
        )}
        {others.map((each) => (
          <Check
            key={each.id}
            label={each.name}
            checked={chosen.includes(each.id)}
            onChange={(checked) =>
              setChosen(
                checked
                  ? [...chosen, each.id]
                  : chosen.filter((one) => one !== each.id)
              )
            }
          />
        ))}
      </fieldset>
      <Check
        label="El lugar no está en una zona cerrada"
        help={closedZones ? `Zonas cerradas: ${closedZones}` : undefined}
        checked={safe}
        onChange={setSafe}
      />
      <FormResult error={send.error} />
      <FormActions
        label={send.isPending ? "Avisando…" : "Pedirles que vayan"}
        disabled={
          send.isPending || !safe || chosen.length < 2 || chosen.length > 6
        }
        onClose={onClose}
      />
    </form>
  )
}
