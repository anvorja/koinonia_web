import { request } from "@/lib/api"

export type ImportJob = {
  id: string
  fileName: string
  status: "PENDING" | "CONFIRMED" | "DISCARDED"
  ignoredColumns: string[]
  createdAt: string
  finishedAt: string | null
  totals: {
    created: number
    updated: number
    skipped: number
    rejected: number
  } | null
}

export type ImportField =
  | "LEGAL_NAME"
  | "BIRTH_DATE"
  | "MEMBERSHIP"
  | "ATTENDING_SINCE"
  | "MEMBER_SINCE"
  | "BAPTISM"
  | "BAPTIZED_ON"
  | "EMAIL"
  | "NEIGHBORHOOD"
  | "OCCUPATION"
  | "CAMPUS"

export type ImportRow = {
  number: number
  sourceCode: string | null
  name: string
  birthDate: string | null
  status: "NEW" | "UNCHANGED" | "CHANGED" | "POSSIBLE_DUPLICATE" | "INVALID"
  problems: string[]
  differences: {
    field: ImportField
    before: string | null
    after: string | null
  }[]
  /** Records, or other rows of the same file, that seem to be the same person. */
  matches: { recordId: string | null; name: string; row: number | null }[]
}

export type ImportView = {
  job: ImportJob
  /** Goes back when confirming, so nothing different from what was seen is done. */
  review: string | null
  rows: ImportRow[]
  results: {
    number: number
    sourceCode: string | null
    outcome: "CREATED" | "UPDATED" | "SKIPPED" | "REJECTED"
    recordId: string | null
    problems: string[]
  }[]
}

const jobs = "/api/v1/admin/import-jobs"

export const fetchImports = () => request<ImportJob[]>(jobs)

export const fetchImport = (id: string) =>
  request<ImportView>(`${jobs}/${encodeURIComponent(id)}`)

export const uploadPeople = (file: File) => {
  const body = new FormData()
  body.append("file", file)
  return request<ImportJob>(jobs, { method: "POST", body })
}

export const confirmImport = ({
  id,
  ...body
}: {
  id: string
  review: string
  approvedRows: number[]
}) => request<ImportJob>(`${jobs}/${id}/confirm`, { method: "POST", body })

export const discardImport = (id: string) =>
  request<null>(`${jobs}/${id}`, { method: "DELETE" })
