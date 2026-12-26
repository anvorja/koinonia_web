import type { ExportField } from "@/features/exports/api/exports"

/** In the order of the columns of the file. */
export const fieldLabels: Record<ExportField, string> = {
  MEMBERSHIP: "Membresía",
  ATTENDING_SINCE: "Desde cuándo asiste",
  MEMBER_SINCE: "Desde cuándo es miembro",
  BAPTISM: "Bautismo",
  EMAIL: "Correo",
  NEIGHBORHOOD: "Barrio",
  OCCUPATION: "Ocupación",
  CAMPUS: "Sede",
}
