import type {
  DataRequest,
  Membership,
  OfficialRecord,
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
      "Asiste desde",
      record.attendingSince && formatDate(record.attendingSince),
    ],
    ["Miembro desde", record.memberSince && formatDate(record.memberSince)],
    ["Bautismo", record.baptizedOn && formatDate(record.baptizedOn)],
  ])
