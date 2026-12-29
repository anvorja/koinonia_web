import type { Trip } from "@/features/trips/api/trips"

export const countPlaces = (places: number) =>
  places === 1 ? "1 cupo" : `${places} cupos`

export const describeFree = (spots: number) =>
  spots === 0
    ? "Sin cupos libres"
    : spots === 1
      ? "1 cupo libre"
      : `${spots} cupos libres`

/** Where the reader stands, or null when the trip is only an offer for them. */
export function describeTrip(trip: Trip) {
  const { ended, endedWhy, own, status, places, receives } = trip
  if (ended === "CANCELLED") return `Se canceló: ${endedWhy}`
  if (ended) return "Este viaje ya terminó"
  if (own) return "Conduces tú"
  if (status === "CONFIRMED") {
    return `Vas en este viaje, con ${countPlaces(places ?? 1)}`
  }
  if (status === "DECLINED") return "Esta vez no hay cupo para ti"
  if (status === "ASKED") {
    return receives
      ? `Pediste ${countPlaces(places ?? 1)}. Aún no responden`
      : "El carro ya salió y no te confirmaron"
  }
  return null
}

/** Opens a map outside. The place is the only thing that leaves, and only when someone presses it. */
export const directionsTo = (meeting: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${meeting}, Cali`)}`
