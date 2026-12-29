import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledSelect } from "@/components/ui/labeled"
import { letIn, takeOut } from "@/features/emergency/api/emergency"
import type { EmergencyBoard } from "@/features/emergency/api/emergency"
import { useEmergencyChange } from "@/features/emergency/hooks/useEmergency"

/** Only a pastor decides who else sees who asked for help. */
export function Team({ board }: { board: EmergencyBoard }) {
  const { emergency, team, trusted } = board
  const { id } = emergency
  const [chosen, setChosen] = useState("")
  const add = useEmergencyChange(letIn)
  const remove = useEmergencyChange(takeOut)
  const others = trusted.filter(
    (each) => !team.some((one) => one.id === each.id)
  )
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Quién dirige</h2>
      <p className="max-w-prose">
        Los pastores, y las personas que agregues aquí. Ven quién pidió ayuda y
        dónde está.
      </p>
      {team.length > 0 && (
        <ul className="max-w-3xl divide-y panel px-5">
          {team.map(({ id: accountId, name }) => (
            <li
              key={accountId}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <span className="min-w-0 font-medium break-words">{name}</span>
              <Button
                variant="outline"
                aria-label={`Quitar a ${name}`}
                disabled={remove.isPending}
                onClick={() => remove.mutate({ id, accountId })}
              >
                Quitar
              </Button>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 ? (
        <div className="max-w-xl space-y-4">
          <LabeledSelect
            label="Agregar a alguien"
            value={chosen}
            onChange={(event) => {
              setChosen(event.target.value)
              add.reset()
            }}
          >
            <option value="">Elige a una persona</option>
            {others.map(({ id: accountId, name }) => (
              <option key={accountId} value={accountId}>
                {name}
              </option>
            ))}
          </LabeledSelect>
          <Button
            variant="outline"
            disabled={!chosen || add.isPending}
            onClick={() =>
              add.mutate(
                { id, accountId: chosen },
                { onSuccess: () => setChosen("") }
              )
            }
          >
            Agregar
          </Button>
        </div>
      ) : (
        <p className="max-w-prose text-muted-foreground">
          Para agregar a alguien, primero autorízalo en «Tareas delicadas», con
          «Activar y dirigir emergencias».
        </p>
      )}
      <FormResult error={add.error ?? remove.error} />
    </section>
  )
}
