import type { Aid, Need } from "@/features/emergency/api/emergency"

export const needLabels: Record<Need, string> = {
  FOOD: "Comida o agua",
  LODGING: "Dónde dormir",
  TRANSPORT: "Que me lleven a otro lugar",
  MEDICINES: "Medicinas",
  CLOTHES: "Ropa o cobijas",
  COMPANY: "Compañía u oración",
  OTHER: "Otra cosa",
}

export const aidLabels: Record<Aid, string> = {
  LODGING: "Hospedaje en mi casa",
  CAR: "Mi carro",
  FOOD: "Preparar o llevar comida",
  HANDS: "Mis manos: cargar, limpiar, organizar",
}

/** For those who read what someone else asked. */
const askedLabels: Record<Need, string> = {
  ...needLabels,
  TRANSPORT: "Transporte a otro lugar",
}

const shortAids: Record<Aid, string> = {
  LODGING: "Hospedaje",
  CAR: "Carro",
  FOOD: "Comida",
  HANDS: "Manos",
}

export const listNeeds = (needs: Need[]) =>
  needs.map((need) => askedLabels[need]).join("; ")

export const listAids = (aids: Aid[]) =>
  aids.map((aid) => shortAids[aid]).join("; ")

export const countPeople = (people: number) =>
  people === 1 ? "1 persona" : `${people} personas`
