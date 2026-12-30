import type { Day } from "@/features/groups/api/groups"
import type {
  Availability,
  Frequency,
  HomeAccess,
  HomeTerms,
} from "@/features/groups/api/homes"
import { dayLabels, describeTime } from "@/features/groups/labels"
import { formatDate } from "@/lib/dates"

export const availabilityLabels: Record<Availability, string> = {
  ALWAYS: "Sí, siempre",
  SOMETIMES: "De vez en cuando",
  DATES: "Solo en ciertas fechas",
  ASK_FIRST: "Primero hablen conmigo",
}

/** The same, said about somebody else. */
const availabilityOf: Record<Availability, string> = {
  ...availabilityLabels,
  ALWAYS: "Siempre",
  ASK_FIRST: "Primero hablen con la persona",
}

export const frequencyLabels: Record<Frequency, string> = {
  EVERY_WEEK: "Cada semana",
  TWICE_A_MONTH: "Hasta dos veces al mes",
  ONCE_A_MONTH: "Una vez al mes",
  LAST_WEEK: "Solo la última semana del mes",
}

export const accessLabels: Record<HomeAccess, string> = {
  NO_STAIRS: "Sin escaleras",
  ELEVATOR: "Hay ascensor",
  STAIRS: "Hay escaleras",
}

const list = new Intl.ListFormat("es", { type: "conjunction" })

/** What someone offers, one idea in each line. */
export function describeHome(home: HomeTerms, own = false) {
  const { firstDay, lastDay } = home
  const days = list.format(
    home.days.map((day: Day) => dayLabels[day].toLowerCase())
  )
  return [
    (own ? availabilityLabels : availabilityOf)[home.availability] +
      (firstDay && lastDay
        ? `: del ${formatDate(firstDay)} al ${formatDate(lastDay)}`
        : ""),
    `Caben ${home.capacity} personas`,
    `${days.charAt(0).toUpperCase()}${days.slice(1)}, de ${describeTime(home.from)} a ${describeTime(home.until)}`,
    frequencyLabels[home.frequency] +
      (home.restWeek ? ", nunca dos semanas seguidas" : ""),
    home.children ? "Recibe niños" : "Sin niños",
    `${accessLabels[home.access]}. ${home.parking ? "Hay parqueadero" : "Sin parqueadero"}`,
  ]
}
