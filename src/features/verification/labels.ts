import type { Baptism, Membership } from "@/features/people/api/people"
import { membershipLabels } from "@/features/people/labels"
import type { DeclarationDraft } from "@/features/verification/api/declarations"
import { formatDate } from "@/lib/dates"

/** In the words of the person who answers. */
export const relationOptions: [Membership, string][] = [
  ["NEWCOMER", "Estoy empezando a asistir"],
  ["RECOGNIZED", "Asisto, pero no soy miembro"],
  ["MEMBER", "Soy miembro"],
]

export const baptismOptions: [Baptism, string][] = [
  ["UNVERIFIED", "Prefiero contarlo después"],
  ["CONFIRMED", "Sí"],
  ["NOT_BAPTIZED", "Todavía no"],
]

const declaredBaptism: Record<Baptism, string> = {
  UNVERIFIED: "No lo dijo",
  CONFIRMED: "Dice que sí",
  NOT_BAPTIZED: "Dice que no",
}

/** For the office: it always reads as something that someone said. */
export const declaredRows = (declared: DeclarationDraft) =>
  [
    ["Nombre completo", declared.legalName],
    [
      "Fecha de nacimiento",
      declared.birthDate && formatDate(declared.birthDate),
    ],
    ["Relación con la iglesia", membershipLabels[declared.membership]],
    [
      "Asiste desde",
      declared.attendingSince && formatDate(declared.attendingSince),
    ],
    ["Se bautizó", declaredBaptism[declared.baptism]],
    ["Teléfono", declared.phone],
    ["Quién le conoce", declared.reference],
  ].filter((row): row is [string, string] => Boolean(row[1]))
