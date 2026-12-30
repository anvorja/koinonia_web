import type { Place } from "@/features/nearby/api/nearby"

const METERS_PER_DEGREE = 111_195
const radians = (degrees: number) => (degrees * Math.PI) / 180

/** How many degrees this distance is, from north to south and from west to east. */
export function degreesAround({ latitude }: Place, meters: number) {
  const tall = meters / METERS_PER_DEGREE
  return { tall, wide: tall / Math.cos(radians(latitude)) }
}

/** In a straight line. Within a city, the curve of the earth changes nothing. */
export const metersBetween = (one: Place, other: Place) =>
  METERS_PER_DEGREE *
  Math.hypot(
    other.latitude - one.latitude,
    (other.longitude - one.longitude) *
      Math.cos(radians((one.latitude + other.latitude) / 2))
  )

/** The edge of everything at this distance, as a closed line. */
export function ringAround(center: Place, meters: number): number[][] {
  const { tall, wide } = degreesAround(center, meters)
  const steps = 72
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (2 * Math.PI * (step % steps)) / steps
    return [
      center.longitude + wide * Math.cos(angle),
      center.latitude + tall * Math.sin(angle),
    ]
  })
}
