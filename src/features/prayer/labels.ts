import type { Audience, OwnPrayer } from "@/features/prayer/api/prayer"
import { dayOf, formatDate } from "@/lib/dates"

export const audienceLabels: Record<Audience, string> = {
  ONLY_ME: "Solo yo",
  PASTORS: "Los pastores",
  GROUP: "Mi grupo",
  COMMUNITY: "La comunidad verificada",
}

export const audienceHelp: Record<Audience, string> = {
  ONLY_ME: "Nadie más la verá.",
  PASTORS: "La leen solo los pastores. Te avisamos cuando la lean.",
  GROUP:
    "La ven de una vez las personas de ese grupo, durante 7 días. Nadie la revisa antes.",
  COMMUNITY:
    "Un pastor la lee antes de publicarla. Después se ve durante 7 días.",
}

/** Where it is now, said to its author. */
export function describeStatus({ status, audience, until }: OwnPrayer) {
  switch (status) {
    case "OPEN":
      return audience === "PASTORS"
        ? "Los pastores aún no la leen"
        : "Solo tuya"
    case "RECEIVED":
      return "Un pastor la leyó"
    case "IN_REVIEW":
      return "Un pastor la leerá antes de publicarla"
    case "RETURNED":
      return "Hay algo por cambiar"
    case "PUBLISHED":
      return isLive(until)
        ? `${audience === "GROUP" ? "Tu grupo" : "La comunidad"} la ve hasta el ${formatDate(dayOf(until!))}`
        : "Su semana terminó y ya nadie más la ve"
    case "ENDED":
      return "Terminada"
  }
}

export const isLive = (until: string | null) =>
  until !== null && new Date(until) > new Date()
