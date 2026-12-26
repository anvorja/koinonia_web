import { Suspense, lazy, useState } from "react"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import type { Closeness, Neighbour, Place } from "@/features/nearby/api/nearby"
import { MapLegend } from "@/features/nearby/components/MapLegend"
import { NeighbourList } from "@/features/nearby/components/NeighbourList"
import { RangeChoice } from "@/features/nearby/components/RangeChoice"
import { useNeighbours } from "@/features/nearby/hooks/useNearby"
import { rangeMeters } from "@/features/nearby/labels"

const NeighbourMap = lazy(() => import("@/features/nearby/map/NeighbourMap"))
const nobody: Neighbour[] = []

export function Neighbours({ home }: { home: Place }) {
  const [within, setWithin] = useState<Closeness>("ONE_KM")
  const [selected, setSelected] = useState<string | null>(null)
  const search = useNeighbours(within)
  const found = search.data?.found ?? nobody
  return (
    <div className="space-y-6">
      <RangeChoice
        value={within}
        onChange={(next) => {
          setWithin(next)
          setSelected(null)
        }}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-3">
          <Suspense
            fallback={
              <div className="h-[min(24rem,50svh)] rounded-2xl bg-muted lg:h-[min(40rem,70svh)]" />
            }
          >
            <NeighbourMap
              home={home}
              found={found}
              meters={rangeMeters[within]}
              selected={selected}
              onSelect={setSelected}
            />
          </Suspense>
          <MapLegend />
        </div>
        <div className="space-y-4">
          {selected && (
            <Button variant="outline" onClick={() => setSelected(null)}>
              Ver a todos
            </Button>
          )}
          {search.error ? (
            <ErrorNotice
              error={search.error}
              onRetry={() => void search.refetch()}
            />
          ) : !search.data ? (
            <p role="status">Buscando…</p>
          ) : found.length > 0 ? (
            <NeighbourList found={found} selected={selected} />
          ) : (
            <p className="rounded-2xl bg-card px-5 py-6 text-muted-foreground">
              Nadie aparece a esta distancia. Prueba con una mayor, o invita a
              tus vecinos de la iglesia a aparecer.
            </p>
          )}
          {search.data?.more && (
            <p>Hay más personas. Elige una distancia menor para verlas.</p>
          )}
        </div>
      </div>
    </div>
  )
}
