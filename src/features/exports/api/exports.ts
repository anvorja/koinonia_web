import type { Membership } from "@/features/people/api/people"
import { request, requestFile } from "@/lib/api"

export type ExportField =
  | "MEMBERSHIP"
  | "ATTENDING_SINCE"
  | "MEMBER_SINCE"
  | "BAPTISM"
  | "EMAIL"
  | "NEIGHBORHOOD"
  | "OCCUPATION"
  | "CAMPUS"

export type NewExport = {
  reason: string
  memberships: Membership[]
  fields: ExportField[]
}

export type DoneExport = NewExport & {
  id: string
  people: number
  leftOut: number
  by: string | null
  exportedAt: string
}

const path = "/api/v1/admin/record-exports"

export const fetchExports = () => request<DoneExport[]>(path)

export const exportPeople = (body: NewExport) =>
  requestFile(path, { method: "POST", body })
