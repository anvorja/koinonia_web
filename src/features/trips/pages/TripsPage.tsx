import { useState } from "react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { WatchNotice } from "@/components/WatchNotice"
import { Button } from "@/components/ui/button"
import { CommunityOnly } from "@/features/talents/components/CommunityOnly"
import type { TripBoard } from "@/features/trips/api/trips"
import { TripForm } from "@/features/trips/components/TripForm"
import { TripItem } from "@/features/trips/components/TripItem"
import { useTrips } from "@/features/trips/hooks/useTrips"
import { NeedNotice } from "@/features/volunteers/components/NeedNotice"
import { useWatching } from "@/hooks/useWatching"

export function TripsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Transporte"
        description="Vamos juntos a los encuentros. Pide un cupo en el carro de alguien de la comunidad."
      />
      <WatchNotice />
      <CommunityOnly>
        <Board />
      </CommunityOnly>
    </div>
  )
}

function Board() {
  const { data, error, refetch } = useTrips()
  const watching = useWatching()
  return (
    <div className="space-y-8">
      {data?.need && !watching && (
        <NeedNotice need={data.need} purpose="viajar con otras personas" />
      )}
      <QueryState
        query={{ data: data?.trips, error, refetch }}
        empty="Por ahora no hay viajes publicados. Vuelve a mirar unos días antes del encuentro."
      >
        {(trips) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {trips.map((trip) => (
              <TripItem
                key={`${trip.id}-${trip.version}`}
                trip={trip}
                ready={!data?.need && !watching}
              />
            ))}
          </ul>
        )}
      </QueryState>
      {data && !data.need && !watching && <Offer board={data} />}
      <p className="max-w-prose text-muted-foreground">
        Antes de subir, revisa que el carro y la persona sean los que dice el
        viaje. Si algo te incomoda, no subas y{" "}
        <Link
          to="/perfil/seguridad"
          className="font-semibold text-secondary-foreground underline underline-offset-4"
        >
          cuéntanos en Seguridad
        </Link>
        . En una emergencia, llama al 123.
      </p>
    </div>
  )
}

function Offer({ board: { driving, events } }: { board: TripBoard }) {
  const [writing, setWriting] = useState(false)
  if (writing) {
    return <TripForm events={events} onClose={() => setWriting(false)} />
  }
  return (
    <section className="max-w-prose space-y-4">
      <h2 className="text-xl font-semibold">¿Tienes carro?</h2>
      {!driving ? (
        <p>
          Para llevar a otras personas, un pastor debe autorizarte. Habla con él
          y dale tu código, que está en tu Perfil.
        </p>
      ) : events.length === 0 ? (
        <p>Cuando haya encuentros en la agenda podrás ofrecer tu carro.</p>
      ) : (
        <Button variant="go" onClick={() => setWriting(true)}>
          Ofrecer mi carro
        </Button>
      )}
    </section>
  )
}
