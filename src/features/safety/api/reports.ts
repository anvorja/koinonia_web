import type {
  Avoid,
  ReportCategory,
  ReportStatus,
} from "@/features/safety/api/safety"
import { request } from "@/lib/api"

export type ReportOutcome =
  "MEASURES" | "NO_MEASURES" | "NOT_ENOUGH" | "REFERRED"

export type ReportPerson = {
  id: string
  displayName: string | null
  code: string
}

/** Without what happened: reading it leaves a trace. */
export type ListedReport = {
  id: string
  category: ReportCategory
  urgent: boolean
  status: ReportStatus
  account: ReportPerson | null
  responsible: string | null
  outcome: ReportOutcome | null
  createdAt: string
}

export type StepKind =
  | "TAKEN"
  | "NOTE"
  | "LINKED"
  | "UNLINKED"
  | "PROFILE_HIDDEN"
  | "PROFILE_SHOWN"
  | "CLOSED"
  | "REOPENED"

export type Report = ListedReport & {
  description: string
  person: string | null
  /** The talent it is about, as it was read when it was reported. */
  talent: string | null
  avoid: Avoid
  answer: string | null
  version: number
  reporter: ReportPerson | null
  /** The one who looks at it attends it. */
  mine: boolean
  suspended: boolean
  profileHidden: boolean
  steps: {
    kind: StepKind
    note: string | null
    by: string | null
    at: string
  }[]
}

const reports = "/api/v1/admin/reports"

type Target = Pick<Report, "id" | "version">

export const fetchReports = (closed: boolean) =>
  request<ListedReport[]>(`${reports}?closed=${closed}`)

export const fetchReport = (id: string) =>
  request<Report>(`${reports}/${encodeURIComponent(id)}`)

export const takeReport = ({ id, version }: Target) =>
  request<null>(`${reports}/${id}/assignment`, {
    method: "POST",
    body: { version },
  })

/** An empty code undoes it. */
export const linkAccount = ({ id, ...body }: Target & { code: string }) =>
  request<null>(`${reports}/${id}/account`, { method: "PUT", body })

export const addNote = ({ id, text }: { id: string; text: string }) =>
  request<null>(`${reports}/${id}/notes`, { method: "POST", body: { text } })

export const hideProfile = ({ id, text }: { id: string; text: string }) =>
  request<null>(`${reports}/${id}/hidden-profile`, {
    method: "PUT",
    body: { text },
  })

export const showProfile = (id: string) =>
  request<null>(`${reports}/${id}/hidden-profile`, { method: "DELETE" })

export const closeReport = ({
  id,
  ...body
}: Target & { outcome: ReportOutcome; answer: string }) =>
  request<null>(`${reports}/${id}/closure`, { method: "POST", body })

export const reopenReport = ({ id, ...body }: Target & { reason: string }) =>
  request<null>(`${reports}/${id}/reopening`, { method: "POST", body })
