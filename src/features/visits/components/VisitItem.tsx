import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import {
  chooseVisitor,
  closeVisit,
  readAddress,
} from "@/features/visits/api/visits"
import type { Visit } from "@/features/visits/api/visits"
import { AddressReader } from "@/features/visits/components/AddressReader"
import { useVisitChange } from "@/features/visits/hooks/useVisits"
import { dayOf, formatDate } from "@/lib/dates"

/** One visit, as the office sees it. */
export function VisitItem({ visit }: { visit: Visit }) {
  const close = useVisitChange(closeVisit)
  const { id, version } = visit
  const assigned = visit.status === "ASSIGNED"
  return (
    <li className="space-y-5 py-5 lg:grid lg:grid-cols-2 lg:space-y-0 lg:gap-x-10">
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold break-words">
            {visit.name ?? "Sin nombre"}
          </h2>
          <p className="font-medium">
            {assigned
              ? `Va ${visit.visitor ?? "alguien sin nombre"}`
              : "Falta elegir quién va"}
          </p>
          <p className="text-muted-foreground">
            Pedida el {formatDate(dayOf(visit.createdAt))}
          </p>
        </div>
        <AddressReader read={() => readAddress(id)} />
      </div>
      <div className="space-y-5">
        <Choose key={version} visit={visit} />
        <div className="flex flex-wrap gap-3">
          {assigned && (
            <ConfirmAction
              label="Ya se hizo"
              danger={false}
              message="La visita se cierra y quien fue deja de ver la dirección."
              confirmLabel="Sí, ya se hizo"
              pendingLabel="Guardando…"
              change={close}
              onConfirm={() => close.mutate({ id, version, done: true })}
            />
          )}
          <ConfirmAction
            label="Cancelar visita"
            message="La persona podrá pedir otra."
            confirmLabel="Sí, cancelar"
            pendingLabel="Cancelando…"
            change={close}
            onConfirm={() => close.mutate({ id, version, done: false })}
          />
        </div>
      </div>
    </li>
  )
}

function Choose({ visit }: { visit: Visit }) {
  const assigned = visit.status === "ASSIGNED"
  const [open, setOpen] = useState(!assigned)
  const [code, setCode] = useState("")
  const choose = useVisitChange(chooseVisitor)
  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        Enviar a otra persona
      </Button>
    )
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!choose.isPending)
      choose.mutate({ id: visit.id, version: visit.version, code })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-4">
      <LabeledInput
        label="Código de quien va"
        value={code}
        maxLength={20}
        autoComplete="off"
        autoCapitalize="characters"
        help="Está en su perfil. Debe tener un rol de pastor, secretaría, protección o líder."
        onChange={(event) => {
          setCode(event.target.value)
          choose.reset()
        }}
      />
      <FormResult error={choose.error} />
      <Button type="submit" disabled={choose.isPending || !code.trim()}>
        {choose.isPending ? "Guardando…" : "Asignar la visita"}
      </Button>
    </form>
  )
}
