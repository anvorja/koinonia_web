import { request } from "@/lib/api"

export type ReportCategory =
  | "HARASSMENT"
  | "VIOLENCE"
  | "MINOR_AT_RISK"
  | "FRAUD"
  | "IMPERSONATION"
  | "CONTENT"
  | "OTHER"

export type ReportStatus = "RECEIVED" | "IN_REVIEW" | "CLOSED"

/** Who must not read it, because the person who reports asked for it. */
export type Avoid = "NOBODY" | "PASTORS" | "CARE_TEAM"

export type OwnReport = {
  id: string
  category: ReportCategory
  description: string
  person: string | null
  status: ReportStatus
  answer: string | null
  createdAt: string
}

export type NewReport = {
  category: ReportCategory
  description: string
  person: string | null
  accountId: string | null
  /** One of that person's talents, when that is what worries. */
  talentId: string | null
  avoid: Avoid
}

export type Blocked = { accountId: string; displayName: string | null }

export type CommunityPerson = {
  accountId: string
  displayName: string | null
  about: string | null
  neighborhood: string | null
  member: boolean
  memberSinceYear: number | null
  baptized: boolean
}

const safety = "/api/v1/safety"

export const fetchCommunityPerson = (id: string) =>
  request<CommunityPerson>(`/api/v1/community/people/${encodeURIComponent(id)}`)

export const fetchOwnReports = () => request<OwnReport[]>(`${safety}/reports`)

export const sendReport = (body: NewReport) =>
  request<OwnReport>(`${safety}/reports`, { method: "POST", body })

export const fetchBlocked = () => request<Blocked[]>(`${safety}/blocks`)

export const blockPerson = (accountId: string) =>
  request<null>(`${safety}/blocks/${accountId}`, { method: "PUT" })

export const unblockPerson = (accountId: string) =>
  request<null>(`${safety}/blocks/${accountId}`, { method: "DELETE" })
