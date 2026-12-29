import { request } from "@/lib/api"

export type Help = "COMPANY" | "PRAYER" | "ERRANDS" | "APPOINTMENT" | "HOUSE"

export type CareVisit = {
  id: string
  /** Of the church, without time zone. */
  day: string
  at: string
  status: "PROPOSED" | "ACCEPTED" | "DECLINED" | "DONE" | "CANCELLED"
  companions: string[]
}

export type CarePerson = { id: string; name: string | null }

export type OwnCare = {
  id: string
  help: Help[]
  status: "WAITING" | "ACTIVE"
  responsible: string | null
  /** The one that has not ended. */
  visit: CareVisit | null
  /** Whom something may be reported about. */
  people: CarePerson[]
}

export type AssignedCare = {
  caseId: string
  name: string | null
  help: Help[]
  responsible: string | null
  visit: CareVisit
  /** The address may be asked for today. */
  showsAddress: boolean
  people: CarePerson[]
}

export type CareCase = {
  id: string
  name: string | null
  help: Help[]
  status: "WAITING" | "ACTIVE"
  responsible: string | null
  /** The reader is responsible. */
  mine: boolean
  /** They accept the visits themselves. */
  usesApp: boolean
  /** A visit ended and nobody asked the person how it went. */
  talkPending: boolean
  visitsDone: number
  /** The newest one. */
  visit: CareVisit | null
  createdAt: string
  version: number
}

export type CareDesk = {
  cases: CareCase[]
  team: CarePerson[]
  /** Whom a pastor cleared to be with vulnerable people. */
  companions: CarePerson[]
}

export type Incident = {
  id: string
  person: string | null
  reporter: string | null
  about: string | null
  text: string
  createdAt: string
  reviewer: string | null
  outcome: string | null
  reviewedAt: string | null
}

type Known = { id: string; version: number }
type OfCase = { id: string; visitId: string }

const own = "/api/v1/me/care"
const going = "/api/v1/me/care-visits"
const admin = "/api/v1/admin/care"
const incidents = "/api/v1/admin/care-incidents"
const post = <T = void>(url: string, body?: unknown) =>
  request<T>(url, { method: "POST", body })

export const fetchCare = async () =>
  (await request<{ care: OwnCare | null }>(own)).care

export const askForCare = (help: Help[]) =>
  request<void>(own, { method: "PUT", body: { help } })

export const withdrawCare = () => request<void>(own, { method: "DELETE" })

export const answerCareVisit = ({
  id,
  accepted,
}: {
  id: string
  accepted: boolean
}) => post(`${own}/visits/${id}/answer`, { accepted })

export const reportIncident = (body: {
  caseId: string
  aboutId: string | null
  text: string
}) => post("/api/v1/me/care-incidents", body)

export const fetchAssignedCare = () => request<AssignedCare[]>(going)

export const readCareAddress = (id: string) =>
  request<{ address: string | null; phone: string | null }>(
    `${going}/${id}/address`
  )

export const finishCareVisit = (id: string) => post(`${going}/${id}/end`)

export const leaveCareVisit = (id: string) =>
  request<void>(`${going}/${id}`, { method: "DELETE" })

export const fetchCareDesk = () => request<CareDesk>(admin)

export const registerCare = (body: {
  recordId: string
  help: Help[]
  allowed: boolean
}) => post(admin, body)

/** Without `accountId` it is the reader. */
export const giveCare = ({
  id,
  accountId = null,
  version,
}: Known & { accountId?: string | null }) =>
  request<void>(`${admin}/${id}/responsible`, {
    method: "PUT",
    body: { accountId, version },
  })

export const readCarePhone = (id: string) =>
  request<{ phone: string | null }>(`${admin}/${id}/phone`)

export const proposeCareVisit = ({
  id,
  ...body
}: Known & { day: string; at: string; companions: string[] }) =>
  post(`${admin}/${id}/visits`, body)

export const acceptCareVisitFor = ({ id, visitId }: OfCase) =>
  post(`${admin}/${id}/visits/${visitId}/acceptance`)

export const cancelCareVisit = ({ id, visitId }: OfCase) =>
  post(`${admin}/${id}/visits/${visitId}/cancellation`)

export const talkedAboutCare = ({ id, version }: Known) =>
  post(`${admin}/${id}/talk`, { version })

export const closeCare = ({ id, version }: Known) =>
  post(`${admin}/${id}/end`, { version })

export const fetchIncidents = () => request<Incident[]>(incidents)

export const reviewIncident = ({
  id,
  outcome,
}: {
  id: string
  outcome: string
}) => post(`${incidents}/${id}/review`, { outcome })
