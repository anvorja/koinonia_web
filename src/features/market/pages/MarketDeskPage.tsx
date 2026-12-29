import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { decideAd } from "@/features/market/api/market"
import type { AdRow } from "@/features/market/api/market"
import { AdFacts } from "@/features/market/components/AdFacts"
import { AdList } from "@/features/market/components/AdList"
import {
  useMarketBoard,
  useMarketChange,
} from "@/features/market/hooks/useMarket"
import { countApplications } from "@/features/market/labels"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import { useAuth } from "@/hooks/useAuth"

export function MarketDeskPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Emprendimientos y empleos"
        description="Comprueba que no pidan dinero, que no muestren la dirección de una casa y que no ofrezcan préstamos, inversiones, ventas en pirámide, apuestas, alcohol, armas ni medicinas."
      />
      <RoleOnly
        allowed={account?.attendsNeeds}
        denied="Solo los pastores y la secretaría revisan los anuncios."
      >
        <Desk />
      </RoleOnly>
    </div>
  )
}

function Desk() {
  const { data, error, refetch } = useMarketBoard()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  const rows = (waiting: boolean) =>
    data
      .filter(({ status }) => (status === "WAITING") === waiting)
      .map((each) => <Row key={`${each.ad.id}-${each.version}`} row={each} />)
  return (
    <div className="space-y-12">
      <AdList title="Por revisar" empty="No hay nada por revisar.">
        {rows(true)}
      </AdList>
      <AdList title="Publicados" empty="Todavía no hay nada publicado.">
        {rows(false)}
      </AdList>
    </div>
  )
}

function Row({
  row: { ad, status, applications, own, version },
}: {
  row: AdRow
}) {
  const [refusing, setRefusing] = useState(false)
  const decide = useMarketChange(decideAd)
  const waiting = status === "WAITING"
  const { id, title } = ad
  return (
    <li className="space-y-4 py-5">
      <div className="space-y-1">
        <h3 className="text-lg font-semibold break-words">
          {ad.kind === "JOB" ? "Empleo" : "Emprendimiento"}: {title}
        </h3>
        <p className="text-muted-foreground">Lo envió {ad.owner}.</p>
      </div>
      <AdFacts ad={ad} />
      {applications > 0 && <p>{countApplications(applications)}.</p>}
      {own ? (
        <p className="text-muted-foreground">
          Es tuyo. Lo atiende otra persona de la oficina.
        </p>
      ) : refusing ? (
        <ReasonForm
          maxLength={300}
          label={waiting ? "Por qué no se publica" : "Por qué se retira"}
          help="Lo lee quien envió el anuncio."
          action={waiting ? "No publicar" : "Retirar"}
          change={decide}
          onSend={(reason) =>
            decide.mutate({ id, version, publish: false, reason })
          }
          onClose={() => setRefusing(false)}
        />
      ) : (
        <>
          <FormResult error={decide.error} />
          <div className="flex flex-wrap gap-3">
            {waiting && (
              <Button
                variant="go"
                aria-label={`Publicar: ${title}`}
                disabled={decide.isPending}
                onClick={() =>
                  decide.mutate({ id, version, publish: true, reason: null })
                }
              >
                Publicar
              </Button>
            )}
            <Button
              variant="outline"
              aria-label={`${waiting ? "No publicar" : "Retirar"}: ${title}`}
              onClick={() => setRefusing(true)}
            >
              {waiting ? "No publicar" : "Retirar"}
            </Button>
          </div>
        </>
      )}
    </li>
  )
}
