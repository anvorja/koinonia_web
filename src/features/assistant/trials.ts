import type { Trial, TrialTurn } from "@/features/assistant/api/assistant"
import { dayOf, formatDate, formatTime } from "@/lib/dates"

export const trialName = ({ startedAt }: Trial) =>
  `${formatDate(dayOf(startedAt))}, ${formatTime(startedAt)}`

export const askedIn = ({ totals }: Trial) =>
  totals.find((each) => each.what === "ASKED")?.amount ?? 0

export const usedCompany = (turn: TrialTurn) => turn.counted.includes("COMPANY")

/** The first one that was counted says how it ended. */
const endings: [what: string, text: string][] = [
  ["LIMITED", "Frenada por ser muchas seguidas"],
  ["COMPANY_FAILED", "Falló la empresa de la IA"],
  ["COMPANY_NONE", "La IA no encontró respuesta"],
  ["COMPANY", "Respondida con la IA"],
  ["REMEMBERED", "Repetida, sin volver a pagar"],
  ["KNOWN", "Respondida sin usar la IA"],
  ["SMALL_TALK", "Saludo o conversación, sin usar la IA"],
  ["ADVICE", "Enviada a hablar con un pastor"],
  ["AMBIGUOUS", "No se entendió"],
  ["PROMPT_INJECTION", "Rechazada: intento de manipularlo"],
  ["PROFANITY", "Rechazada: grosería u ofensa"],
  ["SEXUAL_CONTENT", "Rechazada: contenido sexual"],
  ["SENSITIVE_INFORMATION", "Rechazada: datos de personas"],
  ["MIXED_INTENT", "Rechazada: mezcla temas"],
  ["OUT_OF_SCOPE", "Rechazada: otro tema"],
  ["POSTPONED", "La IA no estaba disponible"],
]

export const endingOf = (turn: TrialTurn) =>
  turn.kind === "DANGER"
    ? "Peligro: enviada al 123"
    : (endings.find(([what]) => turn.counted.includes(what))?.[1] ??
      "Respondida")
