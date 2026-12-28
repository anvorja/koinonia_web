import type {
  Baptism,
  Membership,
  OfficialRecord,
} from "@/features/people/api/people"
import type { CheckedDraft } from "@/features/records/api/records"
import { request } from "@/lib/api"

/** What a person says about themselves. The church has not confirmed it. */
export type DeclarationDraft = {
  legalName: string
  birthDate: string | null
  membership: Membership
  attendingSince: string | null
  baptism: Baptism
  phone: string | null
  reference: string | null
}

export type Declaration = DeclarationDraft & {
  status: "OPEN" | "REJECTED"
  version: number
  sentAt: string
  /** Why it was not accepted. */
  answer: string | null
}

export type Waiting = {
  accountId: string
  legalName: string
  displayName: string | null
  code: string
  sentAt: string
}

export type SimilarRecord = {
  id: string
  record: OfficialRecord
  /** It belongs to another account. */
  taken: boolean
}

export type Review = {
  declaration: Declaration
  displayName: string | null
  code: string
  /** The office took the verification of this account away before. */
  withdrawn: boolean
  self: boolean
  similar: SimilarRecord[]
}

const own = "/api/v1/me/declaration"
const office = "/api/v1/admin/declarations"
const pathOf = (accountId: string) =>
  `${office}/${encodeURIComponent(accountId)}`

type Own = { declaration: Declaration | null }

export const fetchOwnDeclaration = () => request<Own>(own)

export const sendDeclaration = (body: DeclarationDraft) =>
  request<Own>(own, { method: "PUT", body })

export const withdrawDeclaration = () =>
  request<null>(own, { method: "DELETE" })

export const fetchWaiting = () => request<Waiting[]>(office)

export const fetchReview = (accountId: string) =>
  request<Review>(pathOf(accountId))

export const joinRecord = ({
  accountId,
  ...body
}: {
  accountId: string
  recordId: string
  note: string
  version: number
}) => request<null>(`${pathOf(accountId)}/join`, { method: "POST", body })

/** The version of the draft is the one of the declaration. */
export const registerPerson = ({
  accountId,
  ...body
}: CheckedDraft & { accountId: string; anyway: boolean }) =>
  request<null>(`${pathOf(accountId)}/record`, { method: "POST", body })

export const rejectDeclaration = ({
  accountId,
  ...body
}: {
  accountId: string
  reason: string
  version: number
}) => request<null>(`${pathOf(accountId)}/rejection`, { method: "POST", body })
