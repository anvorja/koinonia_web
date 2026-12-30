import type { Closeness, Place, Watched } from "@/features/nearby/api/nearby"

export const ranges: { value: Closeness; label: string }[] = [
  { value: "STEPS", label: "Mi cuadra" },
  { value: "HALF_KM", label: "500 m" },
  { value: "ONE_KM", label: "1 km" },
  { value: "TWO_KM", label: "2 km" },
  { value: "FIVE_KM", label: "5 km" },
]

/** For who looks from any point: there is no block of their own. */
export const distances = ranges.map((range) =>
  range.value === "STEPS" ? { ...range, label: "100 m" } : range
)

export const closenessLabels: Record<Closeness, string> = {
  STEPS: "A unos pasos: tu cuadra, edificio o unidad",
  HALF_KM: "A menos de 500 metros",
  ONE_KM: "A menos de 1 km",
  TWO_KM: "A menos de 2 km",
  FIVE_KM: "A menos de 5 km",
}

export const rangeMeters: Record<Closeness, number> = {
  STEPS: 100,
  HALF_KM: 500,
  ONE_KM: 1000,
  TWO_KM: 2000,
  FIVE_KM: 5000,
}

/** People of the same building share the point. */
export const pointKey = ({ point }: Pick<Watched, "point">) =>
  `${point.latitude},${point.longitude}`

/** Where a map opens when it has no better place. */
export const CITY: Place = { latitude: 3.4372, longitude: -76.5225 }
