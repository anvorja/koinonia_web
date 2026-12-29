import { request } from "@/lib/api"

export type TieKind =
  | "SPOUSE"
  | "PARENT"
  | "CHILD"
  | "ADOPTIVE_PARENT"
  | "ADOPTIVE_CHILD"
  | "STEP_PARENT"
  | "STEP_CHILD"
  | "SIBLING"
  | "HALF_SIBLING"
  | "STEP_SIBLING"
  | "GRANDPARENT"
  | "GRANDCHILD"
  | "GUARDIAN"
  | "WARD"
  | "CAREGIVER"
  | "CARED_FOR"
  | "OTHER"

export type Relative = {
  id: string
  name: string | null
  /** What the other person is to the one who looks at it. */
  kind: TieKind
  status: "PENDING" | "CONFIRMED"
  sent: boolean
  /** Since when it counts. */
  since: string | null
  /** A correction that waits for one of the two. */
  change: { kind: TieKind; sent: boolean } | null
}

export type Past = {
  id: string
  /** The other person, or the home. */
  name: string | null
  /** Null for a home. */
  kind: TieKind | null
  since: string
  until: string
}

export type Resident = {
  id: string
  name: string | null
  minor: boolean
  /** The one of the caller's own minors that this is. */
  minorId: string | null
  active: boolean
  self: boolean
  removable: boolean
}

export type OwnMinor = {
  id: string
  /** What the caller is to the minor. */
  kind: TieKind
  status: "OPEN" | "CONFIRMED" | "REJECTED"
  legalName: string
  birthDate: string
  attendingSince: string | null
  baptizedOn: string | null
  answer: string | null
}

export type Family = {
  /** What the caller still has to do before taking part. */
  needs: "VERIFICATION" | "CONSENT" | "ADULT" | null
  relatives: Relative[]
  /** The date is when the caller entered. */
  home: { name: string; since: string; residents: Resident[] } | null
  invitations: { id: string; home: string; by: string | null }[]
  minors: OwnMinor[]
  /** What ended in the last year. */
  past: Past[]
}

export type MinorDraft = {
  kind: TieKind
  legalName: string
  birthDate: string
  authorized: boolean
  policyVersion: number
}

export type MinorCase = {
  id: string
  kind: TieKind
  status: "OPEN" | "CONFIRMED"
  legalName: string
  birthDate: string
  adultId: string
  adultName: string | null
  adultCode: string
  self: boolean
  version: number
  createdAt: string
}

export type MinorReview = {
  found: MinorCase
  /** Records that seem to be of the same minor. */
  similar: {
    id: string
    legalName: string
    birthDate: string | null
    attendingSince: string | null
    baptizedOn: string | null
  }[]
}

const own = "/api/v1/me/family"
const cases = "/api/v1/admin/minors"
const post = (path: string, body: object) =>
  request<null>(path, { method: "POST", body })
const put = (path: string, body: object) =>
  request<null>(path, { method: "PUT", body })
const remove = (path: string) => request<null>(path, { method: "DELETE" })

type Answer = { id: string; accepted: boolean }

export const fetchFamily = () => request<Family>(own)

export const proposeRelative = (body: { code: string; kind: TieKind }) =>
  post(`${own}/relatives`, body)
export const answerRelative = ({ id, accepted }: Answer) =>
  post(`${own}/relatives/${id}/answer`, { accepted })
export const endRelative = (id: string) => remove(`${own}/relatives/${id}`)

export const correctRelative = ({ id, kind }: { id: string; kind: TieKind }) =>
  post(`${own}/relatives/${id}/correction`, { kind })
export const answerCorrection = ({ id, accepted }: Answer) =>
  post(`${own}/relatives/${id}/correction/answer`, { accepted })
export const deletePast = (id: string) => remove(`${own}/history/${id}`)

export const renameHome = (name: string) => put(`${own}/home`, { name })
export const openHome = (name: string) => post(`${own}/home`, { name })
export const inviteHome = (code: string) =>
  post(`${own}/home/invitations`, { code })
export const answerHome = ({ id, accepted }: Answer) =>
  post(`${own}/home/invitations/${id}/answer`, { accepted })
export const bringMinor = (minorId: string) =>
  post(`${own}/home/minors`, { minorId })
export const leaveHome = (memberId: string) =>
  remove(`${own}/home/members/${memberId}`)

export const declareMinor = (body: MinorDraft) => post(`${own}/minors`, body)
export const withdrawMinor = (id: string) => remove(`${own}/minors/${id}`)

export const fetchMinorCases = () => request<MinorCase[]>(cases)
export const fetchMinorReview = (id: string) =>
  request<MinorReview>(`${cases}/${id}`)
export const confirmMinor = ({
  id,
  ...body
}: {
  id: string
  recordId: string | null
  note: string
  version: number
  anyway: boolean
}) => post(`${cases}/${id}/confirmation`, body)
export const rejectMinor = ({
  id,
  ...body
}: {
  id: string
  reason: string
  version: number
}) => post(`${cases}/${id}/rejection`, body)
export const endMinor = ({ id, reason }: { id: string; reason: string }) =>
  post(`${cases}/${id}/end`, { reason })

/** The requests that wait for the caller. */
export const waitingFamily = ({ invitations, relatives }: Family) =>
  invitations.length +
  relatives.filter(
    ({ sent, status, change }) =>
      (status === "PENDING" && !sent) || (change !== null && !change.sent)
  ).length
