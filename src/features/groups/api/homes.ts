import type { Day, Need } from "@/features/groups/api/groups"
import { request } from "@/lib/api"

export type Availability = "ALWAYS" | "SOMETIMES" | "DATES" | "ASK_FIRST"
export type Frequency =
  "EVERY_WEEK" | "TWICE_A_MONTH" | "ONCE_A_MONTH" | "LAST_WEEK"
export type HomeAccess = "NO_STAIRS" | "ELEVATOR" | "STAIRS"

export type HomeTerms = {
  availability: Availability
  capacity: number
  days: Day[]
  /** HH:mm in the church's time. */
  from: string
  until: string
  frequency: Frequency
  /** Never two weeks in a row. */
  restWeek: boolean
  children: boolean
  parking: boolean
  access: HomeAccess
  /** YYYY-MM-DD, only for certain dates. */
  firstDay: string | null
  lastDay: string | null
}

export type HomeOffer = HomeTerms & {
  status: "WAITING" | "APPROVED" | "RETURNED"
  paused: boolean
  /** Why the pastor did not approve it. */
  note: string | null
  createdAt: string
  version: number
}

export type OwnHome = {
  need: Need | null
  /** Null when the neighborhood is not known. */
  area: string | null
  offer: HomeOffer | null
}

/** Without the address, which nobody asked for yet. */
export type OfferedHome = {
  id: string
  host: string | null
  area: string | null
  own: boolean
  offer: HomeOffer
}

export type HomeDesk = { decides: boolean; offers: OfferedHome[] }

const mine = "/api/v1/me/home-offer"
const desk = "/api/v1/admin/home-offers"

export const fetchOwnHome = () => request<OwnHome>(mine)

export const offerHome = (
  body: HomeTerms & { othersAgree: boolean; version: number | null }
) => request<OwnHome>(mine, { method: "PUT", body })

export const pauseHome = ({
  stop,
  version,
}: {
  stop: boolean
  version: number
}) =>
  request<OwnHome>(`${mine}/${stop ? "pause" : "resumption"}`, {
    method: "POST",
    body: { version },
  })

export const withdrawHome = () => request<null>(mine, { method: "DELETE" })

export const fetchHomeDesk = () => request<HomeDesk>(desk)

export const decideHome = ({
  id,
  approve,
  ...body
}: {
  id: string
  approve: boolean
  version: number
  reason?: string
}) =>
  request<null>(`${desk}/${id}/${approve ? "approval" : "return"}`, {
    method: "POST",
    body,
  })
