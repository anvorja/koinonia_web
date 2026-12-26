import { request } from "@/lib/api"

export type VisitStatus = "REQUESTED" | "ASSIGNED" | "DONE" | "CANCELLED"

/** The visit that the person asked for; null when there is none open. */
export type OwnVisit = {
  visit: {
    status: VisitStatus
    visitor: string | null
    createdAt: string
  } | null
}

/** Without the address: opening it leaves a trace, so it is asked for apart. */
export type Visit = {
  id: string
  name: string | null
  status: VisitStatus
  visitor: string | null
  createdAt: string
  version: number
}

export type Address = {
  address: string | null
  /** Null when the person does not let the church call them. */
  phone: string | null
}

export const fetchOwnVisit = () => request<OwnVisit>("/api/v1/me/visit")

export const askForVisit = () =>
  request<null>("/api/v1/me/visit", { method: "POST" })

export const withdrawVisit = () =>
  request<null>("/api/v1/me/visit", { method: "DELETE" })

export const fetchAssignedVisits = () =>
  request<Visit[]>("/api/v1/me/assigned-visits")

export const readAssignedAddress = (id: string) =>
  request<Address>(`/api/v1/me/assigned-visits/${id}/address`)

export const finishVisit = (id: string) =>
  request<null>(`/api/v1/me/assigned-visits/${id}/end`, { method: "POST" })

export const fetchOpenVisits = () => request<Visit[]>("/api/v1/admin/visits")

export const openVisit = (recordId: string) =>
  request<null>("/api/v1/admin/visits", { method: "POST", body: { recordId } })

export const readAddress = (id: string) =>
  request<Address>(`/api/v1/admin/visits/${id}/address`)

export const chooseVisitor = ({
  id,
  ...body
}: {
  id: string
  code: string
  version: number
}) =>
  request<null>(`/api/v1/admin/visits/${id}/visitor`, { method: "PUT", body })

export const closeVisit = ({
  id,
  ...body
}: {
  id: string
  done: boolean
  version: number
}) => request<null>(`/api/v1/admin/visits/${id}/end`, { method: "POST", body })
