import type { Contract } from "@/features/market/api/market"

export const contractLabels: Record<Contract, string> = {
  INDEFINITE: "Término indefinido",
  FIXED_TERM: "Término fijo",
  TASK: "Obra o labor",
  SERVICES: "Prestación de servicios",
  APPRENTICE: "Aprendizaje",
  BY_DAY: "Por días",
}

export const countApplications = (total: number) =>
  total === 1 ? "1 persona se postuló" : `${total} personas se postularon`

export const adult =
  "Publicar y postularse es para mayores de edad. Si eres adulto, escribe tu fecha de nacimiento en «Tus datos»."
export const why =
  "Para publicar un anuncio o postularte, primero danos permiso de guardar tus datos."
