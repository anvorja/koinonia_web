import { request } from "@/lib/api"
import type { Need } from "@/features/volunteers/api/volunteers"

export type SeatStatus = "ASKED" | "CONFIRMED" | "DECLINED"

/** Only for who drives and who was confirmed, while the trip is open. */
export type Inside = {
  meeting: string
  car: string
  phone: string | null
  chat: string | null
}

export type Trip = {
  id: string
  driver: string | null
  event: string
  eventStartsAt: string
  sector: string
  leavesAt: string
  seats: number
  spots: number
  note: string | null
  receives: boolean
  ended: "CLOSED" | "CANCELLED" | null
  endedWhy: string | null
  /** What the reader asked for, or null. */
  status: SeatStatus | null
  places: number | null
  own: boolean
  waiting: number
  inside: Inside | null
  version: number
}

export type Meeting = {
  id: string
  title: string
  startsAt: string
  endsAt: string
}

export type TripBoard = {
  trips: Trip[]
  /** Where the reader may take people; empty when they do not drive. */
  events: Meeting[]
  driving: boolean
  need: Need | null
}

export type TripDraft = {
  sector: string
  /** In the time of the church, without zone. */
  leavesAt: string | null
  seats: number
  note: string
  meeting: string
  car: string
  phone: string
  chat: string
}

export type Passenger = {
  accountId: string
  name: string | null
  code: string
  places: number
  status: SeatStatus
  message: string | null
  phone: string | null
}

type Versioned = { id: string; version: number }

type Person = { id: string; accountId: string }

const board = "/api/v1/community/trips"

export const fetchTrips = () => request<TripBoard>(board)

export const askForSeat = ({
  id,
  ...body
}: {
  id: string
  places: number
  phone: string
  message: string
}) => request<null>(`${board}/${id}/seat`, { method: "POST", body })

export const leaveTrip = (id: string) =>
  request<null>(`${board}/${id}/seat`, { method: "DELETE" })

export const publishTrip = (body: TripDraft & { eventId: string | null }) =>
  request<{ id: string }>(board, { method: "POST", body })

export const editTrip = ({ id, ...body }: TripDraft & Versioned) =>
  request<null>(`${board}/${id}`, { method: "PUT", body })

export const closeTrip = ({ id, version }: Versioned) =>
  request<null>(`${board}/${id}/closure`, { method: "POST", body: { version } })

export const cancelTrip = ({ id, ...body }: Versioned & { reason: string }) =>
  request<null>(`${board}/${id}/cancellation`, { method: "POST", body })

export const fetchPassengers = (id: string) =>
  request<Passenger[]>(`${board}/${id}/people`)

export const answerPassenger = ({
  id,
  accountId,
  accepted,
}: Person & { accepted: boolean }) =>
  request<null>(`${board}/${id}/people/${accountId}/answer`, {
    method: "POST",
    body: { accepted },
  })

export const dismissPassenger = ({ id, accountId }: Person) =>
  request<null>(`${board}/${id}/people/${accountId}`, { method: "DELETE" })
