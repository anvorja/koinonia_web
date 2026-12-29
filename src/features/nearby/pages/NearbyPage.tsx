import { Suspense, lazy, useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { forgetHome } from "@/features/nearby/api/nearby"
import type { OwnNearby } from "@/features/nearby/api/nearby"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { Needs } from "@/features/nearby/components/Needs"
import { Neighbours } from "@/features/nearby/components/Neighbours"
import { Watch } from "@/features/nearby/components/Watch"
import { useHomeChange, useOwnNearby } from "@/features/nearby/hooks/useNearby"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

const HomePicker = lazy(() => import("@/features/nearby/map/HomePicker"))

export function NearbyPage() {
  const { account } = useAuth()
  if (isTechnical(account))
    return (
      <div className="space-y-8">
        <PageHeader
          title="Cerca de Ti"
          description="Quienes aceptaron aparecer en el mapa. Ves un punto aproximado, nunca la casa. Tú no apareces."
        />
        {account?.secondFactorNeeded ? <SecondFactorNotice /> : <Watch />}
      </div>
    )
  return (
    <div className="space-y-8">
      <PageHeader
        title="Cerca de Ti"
        description="Quién de la comunidad vive en tu cuadra, en tu barrio o a pocos kilómetros."
      />
      <CommunityOnly>
        <Nearby />
      </CommunityOnly>
    </div>
  )
}

function Nearby() {
  const { data: own, error, refetch } = useOwnNearby()
  const [moving, setMoving] = useState(false)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!own) return <p role="status">Cargando…</p>
  const { need, home } = own
  if (need === "VERIFICATION") return null
  if (need === "CONSENT") return <Needs need={need} />
  if (!home || moving) {
    return (
      <Suspense fallback={<p role="status">Cargando el mapa…</p>}>
        <HomePicker
          home={home}
          onDone={() => setMoving(false)}
          onCancel={home ? () => setMoving(false) : undefined}
        />
        <About />
      </Suspense>
    )
  }
  return (
    <div className="space-y-8">
      {need && need !== "HOME" ? (
        <Needs need={need} />
      ) : (
        <Neighbours home={home} />
      )}
      <About />
      <OwnHome own={own} onMove={() => setMoving(true)} />
    </div>
  )
}

function About() {
  return (
    <p className="mt-6 max-w-prose text-muted-foreground">
      Nadie ve tu casa ni tu dirección. Los demás ven un punto movido unos 40
      metros, a veces más y a veces menos, y quienes viven en el mismo edificio
      lo comparten. No usamos tu GPS.
    </p>
  )
}

function OwnHome({ own, onMove }: { own: OwnNearby; onMove: () => void }) {
  const forget = useHomeChange(forgetHome)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Tu casa</h2>
      <p className="max-w-prose">
        {own.need
          ? "Está marcada, y solo tú la ves."
          : "En este mapa solo tú la ves. Puedes cambiarla pocas veces al mes."}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={onMove}>
          Me mudé
        </Button>
        <ConfirmAction
          label="Quitar mi casa"
          message="Dejarás de aparecer en Cerca de Ti y de ver a los demás."
          confirmLabel="Sí, quitar"
          pendingLabel="Quitando…"
          change={forget}
          onConfirm={() => forget.mutate(undefined)}
        />
      </div>
    </section>
  )
}
