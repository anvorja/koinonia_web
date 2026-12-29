import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { revokeClearance } from "@/features/volunteers/api/volunteers"
import type {
  Clearance,
  WaitingClearance,
} from "@/features/volunteers/api/volunteers"
import { ClearForm } from "@/features/volunteers/components/ClearForm"
import type { Chosen } from "@/features/volunteers/components/ClearForm"
import {
  useClearances,
  useVolunteerChange,
} from "@/features/volunteers/hooks/useVolunteers"
import { riskLabels } from "@/features/volunteers/labels"
import { useAuth } from "@/hooks/useAuth"
import { formatDate } from "@/lib/dates"

const blank: Chosen = { name: null, code: "", risk: "", basis: "", until: "" }

export function ClearancesPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Tareas delicadas"
        description="Quién puede servir con niños, con personas vulnerables, con dinero o llevar personas en carro. Ser miembro o estar bautizado no basta: habla antes con la persona."
      />
      <RoleOnly
        allowed={account?.clearsVolunteers}
        denied="Tu cuenta no autoriza tareas delicadas."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

function Desk() {
  const { data, error, refetch } = useClearances()
  const [chosen, setChosen] = useState<Chosen | null>(null)
  if (chosen)
    return <ClearForm chosen={chosen} onClose={() => setChosen(null)} />
  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Esperan tu autorización</h2>
        <QueryState
          query={{ data: data?.waiting, error, refetch }}
          empty="Nadie espera una autorización."
        >
          {(waiting) => (
            <ul className="max-w-3xl divide-y panel px-5">
              {waiting.map((one) => (
                <Waiting
                  key={`${one.code}-${one.risk}-${one.service}`}
                  waiting={one}
                  onClear={() =>
                    setChosen({
                      ...blank,
                      name: one.name,
                      code: one.code,
                      risk: one.risk,
                    })
                  }
                />
              ))}
            </ul>
          )}
        </QueryState>
      </section>
      {data && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Personas autorizadas</h2>
          <QueryState
            query={{ data: data.cleared, error: null, refetch }}
            empty="Todavía no hay personas autorizadas."
          >
            {(cleared) => (
              <ul className="max-w-3xl divide-y panel px-5">
                {cleared.map((one) => (
                  <Cleared
                    key={`${one.accountId}-${one.risk}`}
                    clearance={one}
                    onRenew={() => setChosen({ ...one, until: "" })}
                  />
                ))}
              </ul>
            )}
          </QueryState>
          <Button variant="outline" onClick={() => setChosen(blank)}>
            Autorizar a otra persona
          </Button>
        </section>
      )}
    </div>
  )
}

function Waiting({
  waiting,
  onClear,
}: {
  waiting: WaitingClearance
  onClear: () => void
}) {
  const name = waiting.name ?? "Sin nombre"
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <p className="font-semibold break-words">
          {name}{" "}
          <span className="font-normal text-muted-foreground">
            Código {waiting.code}
          </span>
        </p>
        <p className="font-medium">{riskLabels[waiting.risk]}</p>
        <p className="break-words">
          Se ofreció para {waiting.service}, de {waiting.ministry}
        </p>
      </div>
      {waiting.own ? (
        <p>A ti te debe autorizar otro pastor.</p>
      ) : (
        <Button aria-label={`Autorizar a ${name}`} onClick={onClear}>
          Autorizar
        </Button>
      )}
    </li>
  )
}

function Cleared({
  clearance,
  onRenew,
}: {
  clearance: Clearance
  onRenew: () => void
}) {
  const { accountId, risk, basis, until, by, current } = clearance
  const name = clearance.name ?? "Sin nombre"
  const revoke = useVolunteerChange(revokeClearance)
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <p className="font-semibold break-words">
          {name}{" "}
          <span className="font-normal text-muted-foreground">
            Código {clearance.code}
          </span>
        </p>
        <p className="font-medium">
          {riskLabels[risk]}.{" "}
          {current
            ? `Hasta el ${formatDate(until)}`
            : `Venció el ${formatDate(until)}`}
        </p>
        <p className="max-w-prose break-words whitespace-pre-line">{basis}</p>
        {by && <p className="text-muted-foreground">Autorizó {by}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          aria-label={`Renovar la autorización de ${name}`}
          onClick={onRenew}
        >
          Renovar
        </Button>
        <ConfirmAction
          label="Quitar la autorización"
          message={`${risk === "DRIVING" ? `Los viajes que ${name} publicó se cancelan en unos minutos y avisamos a los pasajeros.` : `${name} deja de servir ahora mismo en las tareas de este tipo, y le avisamos.`}`}
          confirmLabel="Sí, quitarla"
          pendingLabel="Guardando…"
          change={revoke}
          onConfirm={() => revoke.mutate({ accountId, risk })}
        />
      </div>
    </li>
  )
}
