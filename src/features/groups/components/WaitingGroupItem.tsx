import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledTextarea } from "@/components/ui/labeled"
import { decideGroup } from "@/features/groups/api/groups"
import type { Decision, WaitingGroup } from "@/features/groups/api/groups"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { describeSpots, describeWhen } from "@/features/groups/labels"
import { dayOf, formatDate } from "@/lib/dates"

export function WaitingGroupItem({ group }: { group: WaitingGroup }) {
  const { proposer, host, hostAgreed, place, neighbors } = group
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold break-words">{group.name}</h2>
        <p className="font-medium">
          {group.zone}. {group.capacity} cupos. {describeWhen(group)}
        </p>
        <p className="max-w-prose break-words whitespace-pre-line">
          {group.about}
        </p>
        <p>
          Lo propone y lo lideraría {proposer ?? "alguien sin nombre"}. Enviado
          el {formatDate(dayOf(group.createdAt))}
        </p>
        <p className="break-words">
          {hostAgreed
            ? `En casa de ${host ?? "alguien sin nombre"}: ${place}`
            : host
              ? `${host} todavía no confirma que presta su casa`
              : "Todavía no hay una casa"}
        </p>
        <p className="text-muted-foreground">
          {neighbors.length === 0
            ? "No hay otros grupos en ese barrio."
            : `En ese barrio ya hay: ${neighbors
                .map(
                  ({ name, spots }) =>
                    `${name} (${describeSpots(spots).toLowerCase()})`
                )
                .join(", ")}.`}
        </p>
      </div>
      {group.own ? (
        <p>La tuya la debe revisar otra persona.</p>
      ) : (
        <Decide group={group} />
      )}
    </li>
  )
}

function Decide({ group }: { group: WaitingGroup }) {
  const { id, version, hostAgreed } = group
  const [refusing, setRefusing] = useState<Exclude<
    Decision,
    "approval"
  > | null>(null)
  const [reason, setReason] = useState("")
  const decide = useGroupChange(decideGroup)
  if (refusing) {
    const submit = (event: FormEvent) => {
      event.preventDefault()
      if (!decide.isPending) {
        decide.mutate({ id, version, decision: refusing, reason })
      }
    }
    const returning = refusing === "return"
    return (
      <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
        <LabeledTextarea
          label={returning ? "¿Qué debe cambiar?" : "¿Por qué no se aprueba?"}
          autoFocus
          rows={3}
          maxLength={300}
          value={reason}
          help="Lo leerá quien propuso el grupo."
          onChange={(event) => {
            setReason(event.target.value)
            decide.reset()
          }}
        />
        <FormResult error={decide.error} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={decide.isPending}>
            {decide.isPending
              ? "Guardando…"
              : returning
                ? "Pedir el cambio"
                : "No aprobar"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setRefusing(null)
              decide.reset()
            }}
          >
            Volver
          </Button>
        </div>
      </form>
    )
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {hostAgreed && (
          <Button
            variant="go"
            disabled={decide.isPending}
            onClick={() => decide.mutate({ id, version, decision: "approval" })}
          >
            {decide.isPending ? "Guardando…" : "Aprobar"}
          </Button>
        )}
        <Button variant="outline" onClick={() => setRefusing("return")}>
          Pedir un cambio
        </Button>
        <Button variant="outline" onClick={() => setRefusing("rejection")}>
          No aprobar
        </Button>
      </div>
      <FormResult error={decide.error} />
    </div>
  )
}
