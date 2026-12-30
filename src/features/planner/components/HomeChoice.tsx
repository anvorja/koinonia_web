import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { prepareGroup } from "@/features/planner/api/planner"
import type { ChosenHome, Slot } from "@/features/planner/api/planner"
import { usePlannerChange } from "@/features/planner/hooks/usePlanner"

export function HomeChoice({
  home,
  slot,
  decides,
}: {
  home: ChosenHome
  slot: Slot
  decides: boolean
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(home.area ? `Grupo ${home.area}` : "")
  const [leaderCode, setLeaderCode] = useState("")
  const prepare = usePlannerChange(prepareGroup)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!prepare.isPending) {
      prepare.mutate({ ...slot, offerId: home.offerId, name, leaderCode })
    }
  }
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold break-words">
          Casa de {home.host ?? "alguien sin nombre"}
        </h3>
        {home.area && <p className="font-medium">{home.area}</p>}
        <ul className="max-w-prose space-y-1">
          {home.why.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
      {prepare.isSuccess ? (
        <p role="status" className="max-w-prose">
          Listo. Le preguntamos a quien ofreció la casa. Si acepta, el grupo te
          llega a{" "}
          <Link
            to="/administracion/propuestas"
            className="font-medium underline"
          >
            Propuestas de grupos
          </Link>
          .
        </p>
      ) : (
        decides &&
        (open ? (
          <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
            <LabeledInput
              label="Nombre del grupo"
              autoFocus
              maxLength={80}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                prepare.reset()
              }}
            />
            <LabeledInput
              label="Código de quien lo lideraría"
              maxLength={8}
              autoComplete="off"
              value={leaderCode}
              help="Está en su «Perfil». Pregúntale antes si acepta."
              onChange={(event) => {
                setLeaderCode(event.target.value)
                prepare.reset()
              }}
            />
            <FormResult error={prepare.error} />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={prepare.isPending}>
                {prepare.isPending ? "Guardando…" : "Preguntar por la casa"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Volver
              </Button>
            </div>
          </form>
        ) : (
          <Button variant="outline" onClick={() => setOpen(true)}>
            Preparar este grupo
          </Button>
        ))
      )}
    </li>
  )
}
