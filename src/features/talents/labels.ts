import type {
  OwnTalent,
  TalentCategory,
  TalentKind,
  Terms,
} from "@/features/talents/api/talents"
import type { Contact } from "@/features/talents/api/contacts"

export const kindLabels: Record<TalentKind, string> = {
  PROFESSION: "Profesión",
  TRADE: "Oficio",
  TALENT: "Talento",
  INTEREST: "Interés",
}

export const talentCategoryLabels: Record<TalentCategory, string> = {
  HOME_REPAIR: "Hogar y reparaciones",
  TECHNOLOGY: "Tecnología",
  EDUCATION: "Enseñanza",
  HEALTH: "Salud",
  MUSIC: "Música",
  ARTS: "Arte y diseño",
  FOOD: "Cocina",
  BUSINESS: "Negocios y contabilidad",
  LEGAL: "Asuntos legales",
  TRANSPORT: "Transporte",
  CARE: "Cuidado de personas",
  BEAUTY: "Belleza",
  OTHER: "Otra área",
}

export const termsLabels: Record<Terms, string> = {
  NOT_OFFERED: "No lo ofrezco por ahora",
  VOLUNTEER: "Como voluntario",
  PAID: "Con pago",
  BOTH: "Con pago o como voluntario",
}

/** The same, read by someone else. */
export const offerLabels: Record<Terms, string> = {
  NOT_OFFERED: "No lo ofrece por ahora",
  VOLUNTEER: "Lo ofrece como voluntario",
  PAID: "Lo ofrece con pago",
  BOTH: "Lo ofrece con pago o como voluntario",
}

/** Only these can be proved with a document. */
export const canBeReviewed = ({ kind }: { kind: TalentKind }) =>
  kind === "PROFESSION" || kind === "TRADE"

export const reviewLabels: Record<OwnTalent["review"], string> = {
  NONE: "",
  ASKED: "La iglesia debe revisar tu documento. Llévalo a la secretaría.",
  VERIFIED: "Documento revisado por la iglesia",
  REJECTED: "La iglesia no pudo comprobarlo",
}

export const contactState = ({ sent, status }: Contact) =>
  ({
    PENDING: sent ? "Esperas su respuesta" : "Espera tu respuesta",
    ACCEPTED: "En contacto",
    REJECTED: sent ? "No aceptó" : "No aceptaste",
    WITHDRAWN: sent ? "Retiraste la solicitud" : "Retiró la solicitud",
    ENDED: "Contacto terminado",
  })[status]
