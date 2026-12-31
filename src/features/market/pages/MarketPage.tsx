import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { WatchNotice } from "@/components/WatchNotice"
import { Button } from "@/components/ui/button"
import { ReadyToAnswer } from "@/features/emergency/components/ReadyToAnswer"
import type { AdKind, Market } from "@/features/market/api/market"
import { AdForm } from "@/features/market/components/AdForm"
import { AdItem } from "@/features/market/components/AdItem"
import { AdList } from "@/features/market/components/AdList"
import { OwnAdItem } from "@/features/market/components/OwnAdItem"
import { SentItem } from "@/features/market/components/SentItem"
import { useMarket } from "@/features/market/hooks/useMarket"
import { adult, why } from "@/features/market/labels"
import { useAuth } from "@/hooks/useAuth"
import { useWatching } from "@/hooks/useWatching"

export function MarketPage() {
  const { account } = useAuth()
  const watching = useWatching()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Emprendimientos y empleos"
        description="Lo que hace la comunidad y los empleos que conoce. El trato es entre las personas: la iglesia no cobra ni garantiza la calidad o el empleo."
      />
      <WatchNotice here />
      {account?.communityAccess || watching ? (
        <Content watching={watching} />
      ) : (
        <p className="max-w-prose">
          Esta parte se abre cuando la iglesia verifica tu cuenta.
        </p>
      )}
    </div>
  )
}

function Content({ watching }: { watching: boolean }) {
  const { data, error, refetch } = useMarket()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  return (
    <div className="space-y-12">
      {!watching && (
        <ReadyToAnswer need={data.need} adult={adult} why={why}>
          <Mine market={data} />
        </ReadyToAnswer>
      )}
      <Ads
        market={data}
        kind="BUSINESS"
        title="Emprendimientos"
        empty="Todavía no hay emprendimientos publicados."
      />
      <Ads
        market={data}
        kind="JOB"
        title="Empleos"
        empty="Por ahora no hay empleos publicados."
      />
    </div>
  )
}

function Mine({ market: { own, applications } }: { market: Market }) {
  const [writing, setWriting] = useState(false)
  return (
    <div className="space-y-8">
      {writing ? (
        <AdForm onClose={() => setWriting(false)} />
      ) : (
        <Button variant="outline" onClick={() => setWriting(true)}>
          Publicar un anuncio
        </Button>
      )}
      {own.length > 0 && (
        <AdList title="Mis anuncios">
          {own.map((each) => (
            <OwnAdItem key={`${each.id}-${each.version}`} ad={each} />
          ))}
        </AdList>
      )}
      {applications.length > 0 && (
        <AdList title="Mis postulaciones">
          {applications.map((each) => (
            <SentItem key={each.id} application={each} />
          ))}
        </AdList>
      )}
    </div>
  )
}

function Ads({
  market: { ads, applications, need },
  kind,
  title,
  empty,
}: {
  market: Market
  kind: AdKind
  title: string
  empty: string
}) {
  const watching = useWatching()
  return (
    <AdList title={title} empty={empty}>
      {ads
        .filter((each) => each.kind === kind)
        .map((each) => (
          <AdItem
            key={each.id}
            ad={each}
            applied={applications.some(({ jobId }) => jobId === each.id)}
            mayApply={need === null && !watching}
          />
        ))}
    </AdList>
  )
}
