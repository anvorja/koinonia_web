import { cn } from "cn"
import { Link } from "react-router"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { WaitingPrayerItem } from "@/features/prayer/components/WaitingPrayerItem"
import { usePublishedPrayers } from "@/features/prayer/hooks/usePrayers"

/** For who watches over the community without asking for prayer. */
export function PublishedPrayers() {
  return (
    <div className="space-y-6">
      <p className="max-w-prose">
        No ves las que son solo para los pastores, para un grupo o para quien
        las escribió.
      </p>
      <Link
        to="/administracion/oracion"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Las que esperan revisión
      </Link>
      <QueryState
        query={usePublishedPrayers()}
        empty="Ahora no hay peticiones publicadas."
      >
        {(prayers) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {prayers.map((prayer) => (
              <WaitingPrayerItem
                key={`${prayer.id}-${prayer.version}`}
                prayer={prayer}
                published
              />
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}
