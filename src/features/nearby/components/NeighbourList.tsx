import { Link } from "react-router"
import type { Neighbour } from "@/features/nearby/api/nearby"
import { closenessLabels, pointKey } from "@/features/nearby/labels"

/** The same as the map, in words and from near to far. */
export function NeighbourList({
  found,
  selected,
}: {
  found: Neighbour[]
  selected: string | null
}) {
  const shown = selected
    ? found.filter((each) => pointKey(each) === selected)
    : found
  if (shown.length === 0)
    return <p>Nadie de la lista tiene ese nombre o ese barrio.</p>
  const steps = [...new Set(shown.map(({ closeness }) => closeness))]
  return (
    <div className="space-y-6">
      {steps.map((step) => (
        <section key={step} className="space-y-2">
          <h3 className="font-semibold">{closenessLabels[step]}</h3>
          <ul className="divide-y panel px-5">
            {shown
              .filter(({ closeness }) => closeness === step)
              .map(({ accountId, displayName, neighborhood }) => (
                <li key={accountId}>
                  <Link
                    to={`/comunidad/personas/${accountId}`}
                    className="flex min-h-14 flex-col justify-center rounded-lg py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="font-semibold break-words text-secondary-foreground underline underline-offset-4">
                      {displayName ?? "Sin nombre"}
                    </span>
                    {neighborhood && (
                      <span className="break-words text-muted-foreground">
                        Barrio {neighborhood}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
