import type { Day, OwnGroup, Rhythm } from "@/features/groups/api/groups"

export const dayLabels: Record<Day, string> = {
  MONDAY: "Lunes",
  TUESDAY: "Martes",
  WEDNESDAY: "Miércoles",
  THURSDAY: "Jueves",
  FRIDAY: "Viernes",
  SATURDAY: "Sábado",
  SUNDAY: "Domingo",
}

export const rhythmLabels: Record<Rhythm, string> = {
  EVERY_WEEK: "Cada semana",
  TWICE_A_MONTH: "Dos veces al mes",
  ONCE_A_MONTH: "Una vez al mes",
  LAST_WEEK: "La última semana del mes",
}

/** What someone allows in their home. */
export const offeredRhythm: Record<Rhythm, string> = {
  ...rhythmLabels,
  TWICE_A_MONTH: "Hasta dos veces al mes",
  LAST_WEEK: "Solo la última semana del mes",
}

const hour = new Intl.DateTimeFormat("es-CO", {
  timeZone: "UTC",
  hour: "numeric",
  minute: "2-digit",
})

export const describeTime = (time: string) =>
  hour.format(new Date(`2000-01-01T${time}:00Z`))

export const describeWhen = ({
  day,
  time,
  rhythm,
}: {
  day: Day
  time: string
  rhythm: Rhythm
}) =>
  `${dayLabels[day]}, ${describeTime(time)}` +
  (rhythm === "EVERY_WEEK" ? "" : `. ${rhythmLabels[rhythm]}`)

export function describeSpots(spots: number) {
  if (spots === 0) return "Sin cupos"
  return spots === 1 ? "Queda 1 cupo" : `Quedan ${spots} cupos`
}

export const describeLeaders = (leaders: (string | null)[]) =>
  leaders.length === 0
    ? "Todavía no tiene líder"
    : `Lidera: ${leaders.map((name) => name ?? "Sin nombre").join(", ")}`

/** Where it is now, said to whoever belongs to it. */
export function describeState(group: OwnGroup) {
  switch (group.state) {
    case "RETURNED":
      return "El pastor pide un cambio"
    case "REJECTED":
      return "No se aprobó"
    case "PROPOSED":
      if (group.hostAgreed) return "Un pastor la está revisando"
      return group.host || group.hosting
        ? "Falta que confirmen la casa"
        : "Falta elegir una casa"
    case "OFFICIAL":
      if (group.paused) return "La iglesia lo suspendió por ahora"
      if (group.leading) return "Eres líder"
      if (group.hosting && group.hostAgreed) return "Se reúnen en tu casa"
      if (group.status === "IN") return "Estás en este grupo"
      if (group.status === "ASKED") return "El líder aún no responde"
      if (group.status === "DECLINED") return "Por ahora no estás en este grupo"
      return "Aprobado"
  }
}
