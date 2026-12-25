import { request } from "@/lib/api"

export type Membership = "NEWCOMER" | "RECOGNIZED" | "MEMBER" | "INACTIVE"

export type PersonalData = {
  /** The four are null when the person left them empty. */
  phone: string | null
  neighborhood: string | null
  about: string | null
  /** YYYY-MM-DD, like every other day here. */
  birthDate: string | null
}

export type OfficialRecord = {
  legalName: string
  birthDate: string | null
  membership: Membership
  attendingSince: string | null
  memberSince: string | null
  baptizedOn: string | null
  version: number
}

export type RequestKind = "CORRECTION" | "DELETION"

export type DataRequest = {
  id: string
  kind: RequestKind
  message: string
  createdAt: string
  status: "OPEN" | "ACCEPTED" | "REJECTED"
  answer: string | null
}

export type OwnData = {
  personal: PersonalData | null
  official: OfficialRecord | null
  requests: DataRequest[]
  visibility:
    "VISIBLE" | "HIDDEN" | "NOT_VERIFIED" | "BIRTH_DATE_MISSING" | "UNDERAGE"
  community: {
    displayName: string | null
    about: string | null
    neighborhood: string | null
    member: boolean
    memberSinceYear: number | null
    baptized: boolean
  }
}

export type PersonFile = {
  displayName: string | null
  code: string
  self: boolean
  /** Null when the person does not allow the church to keep it. */
  contact: {
    phone: string | null
    neighborhood: string | null
    birthDate: string | null
    mayContact: boolean
  } | null
  official: OfficialRecord | null
  history: { result: OfficialRecord; note: string; changedAt: string }[]
}

export type OpenRequest = {
  id: string
  accountId: string
  displayName: string | null
  code: string
  kind: RequestKind
  message: string
  createdAt: string
}

export const fetchOwnData = () => request<OwnData>("/api/v1/me/data")

export const saveOwnData = (body: PersonalData) =>
  request<OwnData>("/api/v1/me/data", { method: "PUT", body })

export const askAboutData = (body: { kind: RequestKind; message: string }) =>
  request<DataRequest>("/api/v1/me/data-requests", { method: "POST", body })

const recordOf = (accountId: string) =>
  `/api/v1/admin/accounts/${encodeURIComponent(accountId)}/record`

export const fetchPersonFile = (accountId: string) =>
  request<PersonFile>(recordOf(accountId))

export const saveRecord = ({
  accountId,
  ...body
}: OfficialRecord & { accountId: string; note: string }) =>
  request<null>(recordOf(accountId), { method: "PUT", body })

export const fetchOpenRequests = () =>
  request<OpenRequest[]>("/api/v1/admin/data-requests")

export const answerRequest = ({
  id,
  ...body
}: {
  id: string
  accepted: boolean
  answer: string
}) =>
  request<null>(`/api/v1/admin/data-requests/${id}/answer`, {
    method: "POST",
    body,
  })
