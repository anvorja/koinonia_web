import type { CareVisit, Help } from "@/features/care/api/care"
import { churchTime, formatDate, formatTime } from "@/lib/dates"

export const helpLabels: Record<Help, string> = {
  COMPANY: "Compañía y conversación",
  PRAYER: "Oración o lectura de la Biblia",
  ERRANDS: "Mercado, medicinas o vueltas",
  APPOINTMENT: "Ir a una cita médica",
  HOUSE: "Ayuda en la casa",
}

export const helps = Object.keys(helpLabels) as Help[]

/** Some of them already have commas. */
export const listHelp = (chosen: Help[]) =>
  chosen.map((help) => helpLabels[help]).join("; ")

const names = new Intl.ListFormat("es", { type: "conjunction" })

export const listNames = (people: string[]) =>
  names.format(people.map((name) => name || "Sin nombre"))

export const whenOf = ({ day, at }: CareVisit) =>
  `${formatDate(day)}, ${formatTime(churchTime(`${day}T${at.slice(0, 5)}`))}`
