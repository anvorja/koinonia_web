import type { Need as Requirement } from "@/features/volunteers/api/volunteers"
import { request } from "@/lib/api"

export type Days = { firstDay: string; lastDay: string }

export type AvailableThing = {
  id: string
  title: string
  details: string | null
  conditions: string
  owner: string | null
  mine: boolean
  /** When someone else has it. */
  taken: Days[]
}

export type Catalogue = {
  /** Medicines are never here. */
  gifts: { id: string; title: string; details: string | null }[]
  things: AvailableThing[]
}

export type GiftStatus =
  "WAITING" | "AVAILABLE" | "RETURNED" | "ASSIGNED" | "HANDED"

export type OwnGift = {
  id: string
  title: string
  details: string | null
  status: GiftStatus
  atChurch: boolean
  /** Only of a medicine. */
  expiresOn: string | null
  /** Why it was not accepted. */
  reason: string | null
}

export type NeedStatus =
  "WAITING" | "ASSIGNED" | "HANDED" | "CONFIRMED" | "DECLINED"

export type OwnNeed = {
  id: string
  what: string
  medicine: boolean
  status: NeedStatus
  /** What they receive, once the church chooses it. */
  gift: string | null
  /** They may come for it. */
  ready: boolean
  /** They have to show one. */
  prescription: boolean
  reason: string | null
}

export type OwnThing = {
  id: string
  title: string
  details: string | null
  conditions: string
  status: "WAITING" | "AVAILABLE" | "RETURNED" | "WITHDRAWN"
  reason: string | null
  version: number
}

export type Loan = Days & {
  id: string
  thingId: string
  title: string
  conditions: string
  /** Name of the other person. */
  other: string | null
  message: string | null
  status: "ASKED" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "LENT" | "BACK"
  /** The reader confirmed the step that both have to confirm. */
  iSaid: boolean
  otherSaid: boolean
  /** It is not with its owner. */
  out: boolean
  /** Of the other person. */
  phone: string | null
  problems: {
    text: string
    mine: boolean
    createdAt: string
    outcome: string | null
  }[]
}

export type OwnSharing = {
  /** What the reader has to do before taking part. */
  requirement: Requirement | null
  gifts: OwnGift[]
  needs: OwnNeed[]
  things: OwnThing[]
  lent: Loan[]
  borrowed: Loan[]
}

export type MedicineToCheck = {
  id: string
  title: string
  details: string | null
  expiresOn: string
  prescription: boolean
}

export type OfferedGift = {
  id: string
  title: string
  details: string | null
  giver: string | null
  mine: boolean
  status: GiftStatus
  atChurch: boolean
  expiresOn: string | null
  prescription: boolean
  checked: boolean
  createdAt: string
  version: number
}

export type AskedNeed = {
  id: string
  person: string | null
  mine: boolean
  what: string
  medicine: boolean
  status: NeedStatus
  /** What they chose or receive. */
  giftId: string | null
  gift: string | null
  ready: boolean
  /** It is set apart in the inventory, and it is handed over from there. */
  prepared: boolean
  prescription: boolean
  createdAt: string
  version: number
}

export type OfferedThing = {
  id: string
  title: string
  details: string | null
  conditions: string
  owner: string | null
  mine: boolean
  createdAt: string
  version: number
}

export type LoanProblem = {
  id: string
  title: string
  owner: string | null
  borrower: string | null
  fromOwner: boolean
  text: string
  out: boolean
  createdAt: string
}

export type SharingDesk = {
  gifts: OfferedGift[]
  needs: AskedNeed[]
  things: OfferedThing[]
  problems: LoanProblem[]
  /** Someone of the health field may check medicines. */
  medicinesChecked: boolean
}

type Known = { id: string; version: number }

const me = "/api/v1/me"
const admin = "/api/v1/admin"
const post = (url: string, body?: unknown) =>
  request<void>(url, { method: "POST", body })
const remove = (url: string) => request<void>(url, { method: "DELETE" })

export const fetchCatalogue = () =>
  request<Catalogue>("/api/v1/community/sharing")
export const fetchOwnSharing = () => request<OwnSharing>(`${me}/sharing`)

export const offerGift = (body: {
  title: string
  details: string
  medicine: {
    expiresOn: string | null
    prescription: boolean
    fit: boolean
  } | null
}) => post(`${me}/gifts`, body)

export const withdrawGift = (id: string) => remove(`${me}/gifts/${id}`)

export const askForGift = (body: {
  giftId: string | null
  what: string | null
  medicine: boolean
}) => post(`${me}/needs`, body)

export const withdrawNeed = (id: string) => remove(`${me}/needs/${id}`)

export const confirmNeed = (id: string) =>
  post(`${me}/needs/${id}/confirmation`)

export type ThingDraft = { title: string; details: string; conditions: string }

export const offerThing = (body: ThingDraft) => post(`${me}/things`, body)

export const changeThing = ({ id, ...body }: ThingDraft & Known) =>
  request<void>(`${me}/things/${id}`, { method: "PUT", body })

export const withdrawThing = (id: string) => remove(`${me}/things/${id}`)

export const askForLoan = ({
  thingId,
  ...body
}: {
  thingId: string
  firstDay: string | null
  lastDay: string | null
  message: string
  phone: string
}) => post(`${me}/things/${thingId}/loans`, body)

export const answerLoan = ({
  id,
  ...body
}: {
  id: string
  accepted: boolean
  phone?: string
}) => post(`${me}/loans/${id}/answer`, body)

export const cancelLoan = (id: string) => remove(`${me}/loans/${id}`)

/** `back`: it came back. Otherwise, it was handed over. */
export const confirmLoan = ({ id, back }: { id: string; back: boolean }) =>
  post(`${me}/loans/${id}/confirmation`, { back })

export const reportLoan = ({ id, text }: { id: string; text: string }) =>
  post(`${me}/loans/${id}/problem`, { text })

export const fetchMedicines = () =>
  request<{ cleared: boolean; waiting: MedicineToCheck[] }>(`${me}/medicines`)

export const checkMedicine = ({
  id,
  ...body
}: {
  id: string
  good: boolean
  prescription?: boolean
  reason?: string
}) => post(`${me}/medicines/${id}/check`, body)

/** Each reading is recorded. */
export const fetchSharingDesk = () => request<SharingDesk>(`${admin}/sharing`)

/** Only how much waits, without reading what anyone needs. */
export const fetchSharingWork = async () =>
  (await request<{ count: number }>(`${admin}/sharing/waiting`)).count

type Offered = Known & { kind: "gifts" | "things" }

export const publishOffer = ({ kind, id, version }: Offered) =>
  post(`${admin}/${kind}/${id}/publication`, { version })

export const returnOffer = ({
  kind,
  id,
  version,
  reason,
}: Offered & { reason: string }) =>
  post(`${admin}/${kind}/${id}/return`, { version, reason })

export const receiveGift = ({ id, version }: Known) =>
  post(`${admin}/gifts/${id}/arrival`, { version })

export const assignGift = ({
  id,
  version,
  giftId,
}: Known & { giftId: string }) =>
  post(`${admin}/needs/${id}/gift`, { giftId, version })

export const releaseGift = ({ id, version }: Known) =>
  post(`${admin}/needs/${id}/release`, { version })

export const handGift = ({
  id,
  version,
  prescriptionSeen,
}: Known & { prescriptionSeen: boolean }) =>
  post(`${admin}/needs/${id}/handover`, { prescriptionSeen, version })

export const declineNeed = ({
  id,
  version,
  reason,
}: Known & { reason: string }) =>
  post(`${admin}/needs/${id}/rejection`, { version, reason })

export const reviewLoanProblem = ({
  id,
  ...body
}: {
  id: string
  outcome: string
  ended: boolean
}) => post(`${admin}/loan-problems/${id}/review`, body)
