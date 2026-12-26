import { request } from "@/lib/api"

export type Audience = "ONLY_ME" | "PASTORS" | "COMMUNITY"

export type PrayerStatus =
  "OPEN" | "RECEIVED" | "IN_REVIEW" | "RETURNED" | "PUBLISHED" | "ENDED"

/** What the community sees. The author is null when they asked not to be named. */
export type SharedPrayer = {
  id: string
  text: string
  thanks: string | null
  author: string | null
  until: string
  own: boolean
  saved: boolean
}

export type Board = { prayers: SharedPrayer[]; reminded: boolean }

export type PrayerDraft = {
  audience: Audience
  anonymous: boolean
  text: string
  thanks: string
}

export type OwnPrayer = {
  id: string
  audience: Audience
  anonymous: boolean
  text: string
  thanks: string | null
  status: PrayerStatus
  /** What a pastor asks to change. */
  note: string | null
  until: string | null
  createdAt: string
  version: number
}

export type WaitingPrayer = {
  id: string
  audience: Audience
  text: string
  thanks: string | null
  author: string | null
  anonymous: boolean
  own: boolean
  /** The community sees it, and someone asked to read it again. */
  flagged: boolean
  createdAt: string
  version: number
}

type Versioned = { id: string; version: number }

const board = "/api/v1/community/prayers"
const own = "/api/v1/me/prayers"
const queue = "/api/v1/admin/prayers"

export const fetchBoard = () => request<Board>(board)

export const keepPrayer = ({ id, keep }: { id: string; keep: boolean }) =>
  request<null>(`${board}/${id}/saved`, { method: keep ? "PUT" : "DELETE" })

export const flagPrayer = (id: string) =>
  request<null>(`${board}/${id}/flag`, { method: "POST" })

export const remindPrayers = (wanted: boolean) =>
  request<null>("/api/v1/me/prayer-reminder", {
    method: "PUT",
    body: { wanted },
  })

export const fetchOwnPrayers = () => request<OwnPrayer[]>(own)

export const writePrayer = (body: PrayerDraft) =>
  request<OwnPrayer>(own, { method: "POST", body })

export const editPrayer = ({ id, ...body }: PrayerDraft & Versioned) =>
  request<null>(`${own}/${id}`, { method: "PUT", body })

export const renewPrayer = ({ id, version }: Versioned) =>
  request<null>(`${own}/${id}/renewal`, { method: "POST", body: { version } })

export const endPrayer = ({ id, version }: Versioned) =>
  request<null>(`${own}/${id}/end`, { method: "POST", body: { version } })

export const deletePrayer = (id: string) =>
  request<null>(`${own}/${id}`, { method: "DELETE" })

export const fetchWaitingPrayers = () => request<WaitingPrayer[]>(queue)

export const publishPrayer = ({ id, version }: Versioned) =>
  request<null>(`${queue}/${id}/publication`, {
    method: "POST",
    body: { version },
  })

export const returnPrayer = ({ id, ...body }: Versioned & { reason: string }) =>
  request<null>(`${queue}/${id}/return`, { method: "POST", body })

export const receivePrayer = ({ id, version }: Versioned) =>
  request<null>(`${queue}/${id}/reception`, {
    method: "POST",
    body: { version },
  })
