import type { Channel, Interest } from "@/features/newcomers/api/newcomers"

export const channelLabels: Record<Channel, string> = {
  WHATSAPP: "WhatsApp",
  CALL: "Llamada",
  IN_PERSON: "En persona, en la iglesia",
}

export const interestLabels: Record<Interest, string> = {
  KNOW: "Conocer la iglesia",
  COMPANY: "Tener compañía",
  LEARN: "Aprender más de la fe",
  TAKE_PART: "Participar en grupos o servir",
}

export const channels = Object.keys(channelLabels) as Channel[]
export const interests = Object.keys(interestLabels) as Interest[]

export const listInterests = (chosen: Interest[]) =>
  chosen.map((interest) => interestLabels[interest]).join(", ")
