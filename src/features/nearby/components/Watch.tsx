import { Suspense, lazy, useState } from "react"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import type { Watched } from "@/features/nearby/api/nearby"
import { MapLegend } from "@/features/nearby/components/MapLegend"
import { useWatch } from "@/features/nearby/hooks/useNearby"
import { pointKey } from "@/features/nearby/labels"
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

function Everyone({ people }: { people: Watched[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [words, setWords] = useState("")
  const listed = people
    .filter((each) => !selected || pointKey(each) === selected)
    .filter(({ displayName, neighborhood }) =>
      plain(`${displayName ?? ""}\n${neighborhood ?? ""}`).includes(
        plain(words.trim())
      )
    )
  return (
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
            selected={selected}
            onSelect={setSelected}
          />
        </Suspense>
        <MapLegend home={false} />
      </div>
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">
          {people.length === 1 ? "1 persona" : `${people.length} personas`}
        </h2>
        <LabeledInput
          label="Buscar por nombre o barrio"
          type="search"
          value={words}
          onChange={(event) => setWords(event.target.value)}
        />
        {selected && (
          <Button variant="outline" onClick={() => setSelected(null)}>
            Ver a todos
          </Button>
        )}
        {listed.length === 0 ? (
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
      </div>
    </div>
  )
}
