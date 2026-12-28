import { request } from "@/lib/api"

export type ChurchEvent = {
  id: string
  title: string
  description: string | null
  startsAt: string
  endsAt: string
  place: string | null
  audience: "PUBLIC" | "COMMUNITY"
  cancelled: boolean
  /** People may sign up now. */
  open: boolean
  /** Places left. Null when there is no limit. */
  spots: number | null
}

export type SignUpNeed = "NAME" | "CONSENT" | "ADULT"

export type OwnSignUps = {
  /** Events where this person has a place. */
  events: string[]
  /** What this person has to do before signing up. */
  need: SignUpNeed | null
}

export const fetchEvents = () =>
  request<ChurchEvent[]>("/api/v1/events?cancelled=true")

export const fetchOwnSignUps = () =>
  request<OwnSignUps>("/api/v1/events/sign-ups")

export const changeSignUp = ({ id, going }: { id: string; going: boolean }) =>
  request<null>(`/api/v1/events/${id}/sign-up`, {
    method: going ? "PUT" : "DELETE",
  })
