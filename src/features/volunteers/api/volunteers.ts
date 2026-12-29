import { request } from "@/lib/api"

export type Risk =
  | "NONE"
  | "MINORS"
  | "VULNERABLE"
  | "MONEY"
  | "DRIVING"
  | "MEDICINES"
  | "STORE"
  | "EMERGENCY"
  | "RESCUE"

export type ServiceStatus = "OPEN" | "CLOSED" | "CANCELLED"

export type CandidacyStatus = "ASKED" | "ASSIGNED" | "DECLINED"

/** What the person still has to do before offering themselves. */
export type Need = "CONSENT" | "ADULT"

type Described = {
  title: string
  tasks: string
  needs: string | null
  schedule: string
  place: string
  capacity: number
  /** YYYY-MM-DD, last day to offer oneself. */
  until: string
  /** WhatsApp group; only for those who serve and who organizes. */
  chat: string | null
}

export type Service = Described & {
  id: string
  ministry: string
  leaders: (string | null)[]
  risk: Risk
  spots: number
  receives: boolean
  ended: ServiceStatus | null
  endedWhy: string | null
  status: CandidacyStatus | null
  leading: boolean
  /** The reader may do what is delicate about it. */
  cleared: boolean
}

export type OwnClearance = { risk: Risk; until: string; basis: string }

export type Board = {
  services: Service[]
  cleared: OwnClearance[]
  need: Need | null
}

export type Ministry = { id: string; name: string }

export type OrganizedService = Described & {
  id: string
  ministryId: string
  ministry: string
  risk: Risk
  status: ServiceStatus
  endedWhy: string | null
  assigned: number
  waiting: number
  version: number
}

export type ServiceDesk = {
  ministries: Ministry[]
  services: OrganizedService[]
}

export type ServiceDraft = Omit<Described, "chat"> & { chat: string }

export type Volunteer = {
  accountId: string
  name: string | null
  code: string
  status: CandidacyStatus
  message: string | null
  cleared: boolean
  since: string
}

export type Clearance = {
  accountId: string
  name: string | null
  code: string
  risk: Risk
  basis: string
  until: string
  by: string | null
  current: boolean
}

export type WaitingClearance = {
  name: string | null
  code: string
  risk: Risk
  service: string
  ministry: string
  own: boolean
}

export type ClearanceDesk = {
  waiting: WaitingClearance[]
  cleared: Clearance[]
}

type Versioned = { id: string; version: number }

type Person = { id: string; accountId: string }

const board = "/api/v1/community/services"
const desk = "/api/v1/admin/services"
const clearances = "/api/v1/admin/clearances"

export const fetchServices = () => request<Board>(board)

export const offerService = ({
  id,
  message,
}: {
  id: string
  message: string
}) =>
  request<null>(`${board}/${id}/candidacy`, {
    method: "POST",
    body: { message },
  })

export const leaveService = (id: string) =>
  request<null>(`${board}/${id}/candidacy`, { method: "DELETE" })

export const fetchServiceDesk = () => request<ServiceDesk>(desk)

export const publishService = (
  body: ServiceDraft & { ministryId: string; risk: Risk }
) => request<{ id: string }>(desk, { method: "POST", body })

export const editService = ({ id, ...body }: ServiceDraft & Versioned) =>
  request<null>(`${desk}/${id}`, { method: "PUT", body })

export const closeService = ({ id, version }: Versioned) =>
  request<null>(`${desk}/${id}/closure`, { method: "POST", body: { version } })

export const cancelService = ({
  id,
  ...body
}: Versioned & { reason: string }) =>
  request<null>(`${desk}/${id}/cancellation`, { method: "POST", body })

export const fetchVolunteers = (id: string) =>
  request<Volunteer[]>(`${desk}/${id}/people`)

export const answerVolunteer = ({
  id,
  accountId,
  accepted,
}: Person & { accepted: boolean }) =>
  request<null>(`${desk}/${id}/people/${accountId}/answer`, {
    method: "POST",
    body: { accepted },
  })

export const dismissVolunteer = ({ id, accountId }: Person) =>
  request<null>(`${desk}/${id}/people/${accountId}`, { method: "DELETE" })

export const fetchClearances = () => request<ClearanceDesk>(clearances)

export const clearVolunteer = (body: {
  code: string
  risk: Risk
  basis: string
  until: string | null
}) => request<null>(clearances, { method: "POST", body })

export const revokeClearance = ({
  accountId,
  risk,
}: {
  accountId: string
  risk: Risk
}) => request<null>(`${clearances}/${accountId}/${risk}`, { method: "DELETE" })
