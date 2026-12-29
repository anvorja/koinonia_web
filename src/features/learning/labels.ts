import type { Area, Workshop } from "@/features/learning/api/learning"
import { churchTime, dayOf, formatDay, formatTime } from "@/lib/dates"

export const areaLabels: Record<Area, string> = {
  STUDY: "Estudio",
  WORK: "Trabajo",
  TRADE: "Oficios",
}

export const listAreas = (areas: Area[]) =>
  areas.map((area) => areaLabels[area]).join(", ")

export const countWeeks = (weeks: number) =>
  weeks === 1 ? "1 semana" : `${weeks} semanas`

export function sayWhen({
  startsAt,
  endsAt,
}: Pick<Workshop, "startsAt" | "endsAt">) {
  const start = churchTime(startsAt)
  const end = churchTime(endsAt)
  return dayOf(start) === dayOf(end)
    ? `${formatDay(start)}, de ${formatTime(start)} a ${formatTime(end)}`
    : `Desde ${formatDay(start).toLowerCase()}, ${formatTime(start)}, hasta ${formatDay(end).toLowerCase()}, ${formatTime(end)}`
}

export function sayPlaces({
  free,
  waiting,
}: Pick<Workshop, "free" | "waiting">) {
  if (free > 0) return free === 1 ? "Queda 1 cupo" : `Quedan ${free} cupos`
  if (waiting === 0) return "No quedan cupos"
  return waiting === 1
    ? "No quedan cupos. 1 persona en lista de espera"
    : `No quedan cupos. ${waiting} personas en lista de espera`
}
