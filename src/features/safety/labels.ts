import type { ReportOutcome, StepKind } from "@/features/safety/api/reports"
import type {
  Avoid,
  ReportCategory,
  ReportStatus,
} from "@/features/safety/api/safety"

export const categoryLabels: Record<ReportCategory, string> = {
  HARASSMENT: "Acoso o mensajes que no quiero",
  VIOLENCE: "Violencia o amenazas",
  MINOR_AT_RISK: "Un menor de edad en riesgo",
  FRAUD: "Pide dinero o parece una estafa",
  IMPERSONATION: "Se hace pasar por otra persona",
  CONTENT: "Contenido ofensivo o inapropiado",
  OTHER: "Otra cosa",
}

export const statusLabels: Record<ReportStatus, string> = {
  RECEIVED: "Recibida",
  IN_REVIEW: "En revisión",
  CLOSED: "Terminada",
}

export const avoidLabels: Record<Avoid, string> = {
  NOBODY: "Todo el equipo que atiende denuncias",
  PASTORS: "El equipo, menos los pastores",
  CARE_TEAM: "El equipo, menos el equipo de protección",
}

export const outcomeLabels: Record<ReportOutcome, string> = {
  MEASURES: "Se tomaron medidas",
  NO_MEASURES: "No hicieron falta medidas",
  NOT_ENOUGH: "No hubo información suficiente",
  REFERRED: "Se llevó a las autoridades",
}

export const stepLabels: Record<StepKind, string> = {
  TAKEN: "Se hizo cargo",
  NOTE: "Nota",
  LINKED: "Indicó la cuenta",
  UNLINKED: "Quitó la cuenta",
  PROFILE_HIDDEN: "Ocultó el perfil",
  PROFILE_SHOWN: "Mostró de nuevo el perfil",
  CLOSED: "La terminó",
  REOPENED: "La abrió de nuevo",
}
