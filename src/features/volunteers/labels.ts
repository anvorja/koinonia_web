import type {
  OrganizedService,
  Risk,
  Service,
} from "@/features/volunteers/api/volunteers"

export const riskLabels: Record<Risk, string> = {
  NONE: "No es una tarea delicada",
  MINORS: "Con niños o adolescentes",
  VULNERABLE: "Con personas vulnerables",
  MONEY: "Con dinero",
  DRIVING: "Llevar personas en carro",
  MEDICINES: "Revisar medicinas",
  STORE: "Llevar el inventario de donaciones",
  EMERGENCY: "Activar y dirigir emergencias",
  RESCUE: "Ir a ayudar en emergencias",
}

export const delicateRisks: Risk[] = [
  "MINORS",
  "VULNERABLE",
  "MONEY",
  "DRIVING",
  "MEDICINES",
  "STORE",
  "EMERGENCY",
  "RESCUE",
]

/** Where the reader stands, or null when they have not offered themselves. */
export function describeStanding({ status, ended, endedWhy }: Service) {
  if (ended === "CANCELLED") {
    return `Se canceló${endedWhy ? `: ${endedWhy}` : ""}`
  }
  if (status === "ASSIGNED") {
    return ended ? "Serviste aquí. Ya terminó" : "Estás sirviendo aquí"
  }
  if (ended) return "Ya no recibe personas"
  if (status === "ASKED") return "Te ofreciste. Aún no responden"
  if (status === "DECLINED") return "Por ahora no te necesitan aquí"
  return null
}

export function describeService({
  status,
  endedWhy,
  assigned,
  capacity,
}: OrganizedService) {
  if (status === "CANCELLED") return `Cancelado: ${endedWhy}`
  const people = `${assigned} de ${capacity} cupos ocupados`
  return status === "CLOSED" ? `Cerrado. ${people}` : people
}
