import { request } from "@/lib/api"

export type Membership = "NEWCOMER" | "RECOGNIZED" | "MEMBER" | "INACTIVE"

export type PersonalData = {
  /** All are null when the person left them empty. */
  phone: string | null
  neighborhood: string | null
  about: string | null
  /** Never for the community. */
  address: string | null
  /** YYYY-MM-DD, like every other day here. */
  birthDate: string | null
}

export type OfficialRecord = {
  legalName: string
  birthDate: string | null
  membership: Membership
  attendingSince: string | null
  memberSince: string | null
  baptism: Baptism
  baptizedOn: string | null
  email: string | null
  neighborhood: string | null
  occupation: string | null
  campus: string | null
  address: string | null
  /** The person already looked at it. */
  reviewed: boolean
  version: number
  /** Calculated by the server each time; null in the history. */
  figures: Figures | null
}

export type Baptism = "CONFIRMED" | "NOT_BAPTIZED" | "UNVERIFIED"

export type AgeGroup = "CHILD" | "TEENAGER" | "YOUNG" | "ADULT" | "SENIOR"

export type Figures = {
  age: number | null
  ageGroup: AgeGroup | null
  nextBirthday: string | null
  yearsAttending: number | null
  yearsAsMember: number | null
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
    | "WITHHELD"
    | "VISIBLE"
    | "HIDDEN"
    | "NOT_VERIFIED"
    | "BIRTH_DATE_MISSING"
    | "UNDERAGE"
  community: {
    accountId: string
    displayName: string | null
    about: string | null
    neighborhood: string | null
    member: boolean
    memberSinceYear: number | null
    baptized: boolean
  }
}

export type PersonFile = {
  /** Null while the church keeps nothing about this account. */
  recordId: string | null
  displayName: string | null
  /** Null while the person has no account. */
  code: string | null
  sourceCode: string | null
  self: boolean
  /** Null when the person does not allow the church to keep it. */
  contact: {
    phone: string | null
    neighborhood: string | null
    address: string | null
    birthDate: string | null
    mayContact: boolean
  } | null
  /** What the person sent to be recognized, while nobody has answered it. */
  declared?: Pick<
    OfficialRecord,
    "legalName" | "birthDate" | "attendingSince" | "membership" | "baptism"
  > | null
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

export const updateOwnRecord = (
  body: Pick<OfficialRecord, "neighborhood" | "occupation" | "version">
) => request<OwnData>("/api/v1/me/record", { method: "PUT", body })

export const askAboutData = (body: { kind: RequestKind; message: string }) =>
  request<DataRequest>("/api/v1/me/data-requests", { method: "POST", body })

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
