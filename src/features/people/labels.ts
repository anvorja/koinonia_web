import type {
  DataRequest,
  Membership,
  OfficialRecord,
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

/** Only what the church has filled in. */
export const recordRows = (record: OfficialRecord) =>
  [
    ["Nombre completo", record.legalName],
    ["Relación con la iglesia", membershipLabels[record.membership]],
    ["Fecha de nacimiento", record.birthDate && formatDate(record.birthDate)],
    [
      "Asiste desde",
      record.attendingSince && formatDate(record.attendingSince),
    ],
    ["Miembro desde", record.memberSince && formatDate(record.memberSince)],
    ["Bautismo", record.baptizedOn && formatDate(record.baptizedOn)],
  ].filter((row): row is [string, string] => Boolean(row[1]))
