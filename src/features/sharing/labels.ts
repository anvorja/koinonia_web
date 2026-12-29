import type {
  Days,
  Loan,
  OwnGift,
  OwnNeed,
  OwnThing,
} from "@/features/sharing/api/sharing"
import { formatDate } from "@/lib/dates"

export const daysOf = ({ firstDay, lastDay }: Days) =>
  firstDay === lastDay
    ? formatDate(firstDay)
    : `${formatDate(firstDay)} a ${formatDate(lastDay)}`

export function describeGift({ status, atChurch, reason }: OwnGift) {
  switch (status) {
    case "WAITING":
      return "La oficina lo está leyendo"
    case "RETURNED":
      return `No se pudo recibir: ${reason}`
    case "HANDED":
      return "Ya se entregó. ¡Gracias por dar!"
    default:
      return atChurch ? "Ya está en la iglesia" : "Llévalo a la iglesia"
  }
}

export function describeNeed({ status, ready, reason }: OwnNeed) {
  switch (status) {
    case "WAITING":
      return "La oficina lo está mirando"
    case "ASSIGNED":
      return ready
        ? "Ya puedes recogerlo en la iglesia"
        : "Hay algo para ti. Te avisamos cuando puedas recogerlo"
    case "HANDED":
      return "La oficina dice que ya lo recibiste"
    case "CONFIRMED":
      return "Ya lo recibiste"
    case "DECLINED":
      return `Por ahora no podemos ayudarte con esto: ${reason}`
  }
}

export function describeThing({ status, reason }: OwnThing) {
  switch (status) {
    case "WAITING":
      return "La oficina lo está leyendo"
    case "AVAILABLE":
      return "La comunidad lo puede pedir"
    case "RETURNED":
      return `No se pudo publicar: ${reason}`
    case "WITHDRAWN":
      return "Lo retiraste"
  }
}

export function describeLoan(
  { status, iSaid, otherSaid }: Loan,
  lending: boolean,
  other: string
) {
  switch (status) {
    case "ASKED":
      return lending ? "Espera tu respuesta" : "Espera la respuesta del dueño"
    case "ACCEPTED":
      if (iSaid) return `Falta que ${other} confirme que se entregó`
      return otherSaid
        ? `${other} dice que ya se entregó. Confírmalo tú también`
        : "Aceptado. Acuerden dónde entregarlo"
    case "LENT":
      if (iSaid) return `Falta que ${other} confirme que se devolvió`
      if (otherSaid)
        return `${other} dice que ya se devolvió. Confírmalo tú también`
      return lending ? `Lo tiene ${other}` : "Lo tienes tú"
    case "BACK":
      return "Terminado"
    case "DECLINED":
      return "No se pudo prestar"
    case "CANCELLED":
      return "Cancelado"
  }
}
