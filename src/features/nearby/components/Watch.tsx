import { Suspense, lazy, useCallback, useMemo, useState } from "react"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import type { Closeness, Place, Watched } from "@/features/nearby/api/nearby"
import { MapLegend } from "@/features/nearby/components/MapLegend"
import { RangeChoice } from "@/features/nearby/components/RangeChoice"
import { metersBetween } from "@/features/nearby/distance"
import { useWatch } from "@/features/nearby/hooks/useNearby"
import { distances, pointKey, rangeMeters } from "@/features/nearby/labels"
import { plain } from "@/lib/text"

const NeighbourMap = lazy(() => import("@/features/nearby/map/NeighbourMap"))

/** Everyone who chose to appear, for who watches over the community and is not on the map. */
export function Watch() {
  const watch = useWatch()
  return (
    <div className="space-y-4">
      <QueryState
        query={{ ...watch, data: watch.data?.people }}
        empty="Nadie ha aceptado aparecer todavía."
      >
        {(people) => <Everyone people={people} />}
      </QueryState>
      {watch.data?.more && (
        <p>Hay más personas de las que caben en esta lista.</p>
      )}
    </div>
  )
}

type Around = { center: Place | null; within: Closeness }

function Everyone({ people }: { people: Watched[] }) {
  const [around, setAround] = useState<Around | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [words, setWords] = useState("")
  const { center = null, within = "HALF_KM" } = around ?? {}
  const near = useMemo(
    () => (center ? nearTo(people, center, rangeMeters[within]) : people),
    [people, center, within]
  )
  const setCenter = useCallback((place: Place) => {
    setSelected(null)
    setAround((now) => now && { ...now, center: place })
  }, [])
  const waiting = around !== null && !center
  const count = near.length === 1 ? "1 persona" : `${near.length} personas`
  const listed = near
    .filter((each) => !selected || pointKey(each) === selected)
    .filter(({ displayName, neighborhood }) =>
      plain(`${displayName ?? ""}\n${neighborhood ?? ""}`).includes(
        plain(words.trim())
      )
    )
  const change = (next: Around | null) => {
    setSelected(null)
    setAround(next)
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button
          variant={around ? "outline" : "default"}
          aria-pressed={!around}
          onClick={() => change(null)}
        >
          Toda la comunidad
        </Button>
        <Button
          variant={around ? "default" : "outline"}
          aria-pressed={around !== null}
          onClick={() => change({ center, within })}
        >
          Alrededor de un punto
        </Button>
      </div>
      {around && (
        <>
          <RangeChoice
            value={within}
            options={distances}
            onChange={(next) => change({ center, within: next })}
          />
          {/* Beside the map, so touching it shows the answer without scrolling. */}
          <div className="max-w-prose" role="status">
            {waiting ? (
              "Toca un lugar del mapa para contar quién vive cerca."
            ) : (
              <>
                <p className="text-lg font-semibold">
                  {count} a menos de {distanceName(within)}
                </p>
                Toca otro lugar para mover el punto.
              </>
            )}
          </div>
        </>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-3">
          <Suspense
            fallback={
              <div className="h-[min(24rem,50svh)] rounded-panel bg-muted lg:h-[min(40rem,70svh)]" />
            }
          >
            <NeighbourMap
              home={null}
              found={people}
              center={center}
              meters={rangeMeters[within]}
              onPoint={around ? setCenter : undefined}
              selected={selected}
              onSelect={setSelected}
            />
          </Suspense>
          <MapLegend home={false} point={center !== null} />
        </div>
        <div className="space-y-4">
          {!waiting && (
            <h2 className="text-lg font-semibold">
              {center ? "Lista de personas" : count}
            </h2>
          )}
          {!waiting && near.length > 0 && (
            <LabeledInput
              label="Buscar por nombre o barrio"
              type="search"
              value={words}
              onChange={(event) => setWords(event.target.value)}
            />
          )}
          {selected && (
            <Button variant="outline" onClick={() => setSelected(null)}>
              Ver a todos
            </Button>
          )}
          {waiting ? null : near.length === 0 ? (
            <p className="panel px-5 py-6 text-muted-foreground">
              Nadie aparece a esta distancia. Prueba con una mayor o toca otro
              lugar.
            </p>
          ) : listed.length === 0 ? (
            <p>Nadie de la lista tiene ese nombre o ese barrio.</p>
          ) : (
            <ul className="max-h-[70svh] divide-y overflow-y-auto panel px-5">
              {listed.map((each) => (
                <li key={each.accountId} className="py-3">
                  <button
                    type="button"
                    aria-pressed={selected === pointKey(each)}
                    onClick={() => setSelected(pointKey(each))}
                    className="flex min-h-11 w-full flex-col justify-center rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="font-semibold break-words">
                      {each.displayName ?? "Sin nombre"}
                    </span>
                    <span className="break-words text-muted-foreground">
                      {each.neighborhood
                        ? `Barrio ${each.neighborhood}`
                        : "No muestra su barrio"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {center && (
            <p className="text-muted-foreground">
              Cada persona se ve en un punto aproximado, así que en el borde la
              cuenta puede variar un poco.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

const distanceName = (within: Closeness) =>
  distances.find(({ value }) => value === within)!.label

/** From near to far. */
const nearTo = (people: Watched[], center: Place, meters: number) =>
  people
    .map((each) => ({ each, away: metersBetween(center, each.point) }))
    .filter(({ away }) => away <= meters)
    .sort((one, other) => one.away - other.away)
    .map(({ each }) => each)
