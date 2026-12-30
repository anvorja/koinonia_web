import type {
  AgeGroup,
  Baptism,
  DataRequest,
  Membership,
  OfficialRecord,
  OwnData,
  PersonalData,
  RequestKind,
} from "@/features/people/api/people"
import { formatDate } from "@/lib/dates"

export const membershipLabels: Record<Membership, string> = {
  NEWCOMER: "Nuevo congregante",
  RECOGNIZED: "Congregante",
  MEMBER: "Miembro",
  INACTIVE: "Inactivo",
}

/** What the office confirmed, never what someone said of themselves. */
export const relationOf = (membership: Membership | null | undefined) =>
  membership ? membershipLabels[membership] : "Por confirmar"

export const baptismLabels: Record<Baptism, string> = {
  CONFIRMED: "Confirmado",
  NOT_BAPTIZED: "No se ha bautizado",
  UNVERIFIED: "Sin verificar",
}

const ageGroupLabels: Record<AgeGroup, string> = {
  CHILD: "niñez",
  TEENAGER: "adolescencia",
  YOUNG: "juventud",
  ADULT: "adultez",
  SENIOR: "persona mayor",
}

const years = (count: number | null | undefined) =>
  count == null
    ? null
    : count === 0
      ? "Menos de un año"
      : `${count} ${count === 1 ? "año" : "años"}`

export const requestLabels: Record<RequestKind, string> = {
  CORRECTION: "Corregir un dato",
  DELETION: "Borrar mis datos",
}

export const requestStates: Record<DataRequest["status"], string> = {
  OPEN: "En espera de respuesta",
  ACCEPTED: "Aceptada",
  REJECTED: "No aceptada",
}

const filled = (rows: [string, string | null | undefined][]) =>
  rows.filter((row): row is [string, string] => Boolean(row[1]))

/** Only what the person has written. */
export const personalRows = (data: PersonalData | null) =>
  filled([
    ["Teléfono", data?.phone],
    ["Barrio", data?.neighborhood],
    ["Dirección", data?.address],
    ["Fecha de nacimiento", data?.birthDate && formatDate(data.birthDate)],
    ["Sobre ti", data?.about],
  ])

/** Only what the church has filled in. */
export const recordRows = (record: OfficialRecord) =>
  filled([
    ["Nombre completo", record.legalName],
    ["Relación con la iglesia", membershipLabels[record.membership]],
    ["Fecha de nacimiento", record.birthDate && formatDate(record.birthDate)],
    [
      "Edad",
      record.figures?.ageGroup &&
        `${years(record.figures.age)} (${ageGroupLabels[record.figures.ageGroup]})`,
    ],
    [
      "Próximo cumpleaños",
      record.figures?.nextBirthday && formatDate(record.figures.nextBirthday),
    ],
    [
      "Asiste desde",
      record.attendingSince && formatDate(record.attendingSince),
    ],
    ["Años congregándose", years(record.figures?.yearsAttending)],
    ["Miembro desde", record.memberSince && formatDate(record.memberSince)],
    ["Antigüedad como miembro", years(record.figures?.yearsAsMember)],
    [
      "Bautismo",
      record.baptizedOn
        ? formatDate(record.baptizedOn)
        : baptismLabels[record.baptism],
    ],
    ["Sede", record.campus],
    ["Correo", record.email],
    ["Barrio", record.neighborhood],
    ["Dirección", record.address],
    ["Ocupación", record.occupation],
  ])

/** What a community profile says besides the name and the presentation. */
export const profileFacts = ({
  neighborhood,
  member,
  memberSinceYear,
  baptized,
}: Omit<OwnData["community"], "accountId" | "displayName" | "about">) =>
  [
    neighborhood && `Barrio ${neighborhood}`,
    member &&
      (memberSinceYear ? `Miembro desde ${memberSinceYear}` : "Miembro"),
    baptized && "Bautismo confirmado por la iglesia",
  ].filter((fact) => typeof fact === "string" && fact !== "") as string[]
