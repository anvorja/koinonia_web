import { request } from "@/lib/api"

export type Area = {
  code: string
  name: string
  kind: "BARRIO" | "SECTOR" | "CORREGIMIENTO"
  comuna: string | null
}

/** Where the person is counted. */
export type OwnArea = { known: "AREA" | "OUTSIDE" | "NO"; name: string | null }

export type CoverageState = "NEEDS_GROUP" | "COVERED" | "FEW"

export type Coverage = {
  code: string
  name: string
  comuna: string | null
  /** Null when they are few: with the number, someone could tell who they are. */
  interested: number | null
  groups: number
  free: number
  /** Places in the areas that touch it. */
  near: number
  state: CoverageState
}

export type Summary = {
  at: string
  source: string
  needed: number
  wholeCity: boolean
  sectors: string[]
  /** Null for who sees the whole city. */
  ownAreas: number | null
  interested: number | null
  areas: Coverage[]
  unknown: number | null
  outside: number | null
  /** Groups whose area is not in the map; null for who only sees a sector. */
  unplaced: string[] | null
}

export type Comuna = {
  /** Null for the countryside. */
  code: string | null
  /** Null when they are few. */
  people: number | null
  groups: number
  free: number
}

export type Distribution = {
  at: string
  source: string
  /** With fewer people, the number is hidden. */
  minimum: number
  /** Null when it would give a hidden number away. */
  total: number | null
  comunas: Comuna[]
  outside: number | null
}

export type Sector = { id: string; name: string; areas: string[] }

const interest = "/api/v1/me/group-interest"

export const fetchAreas = () =>
  request<{ source: string; areas: Area[] }>("/api/v1/areas")

export const fetchOwnArea = () => request<OwnArea>("/api/v1/me/area")

/** What the place has to be like. Nobody asks why. */
export type GroupNeeds = { near: boolean; stepFree: boolean }

export type Interest = GroupNeeds & { since: string | null }

export const fetchInterest = () => request<Interest>(interest)

export const wantGroup = (needs: GroupNeeds) =>
  request<Interest>(interest, { method: "PUT", body: needs })

export const stopWantingGroup = () =>
  request<null>(interest, { method: "DELETE" })

export const fetchSummary = () =>
  request<Summary>("/api/v1/admin/territorial-summary")

export const fetchDistribution = () =>
  request<Distribution>("/api/v1/admin/community-by-comuna")

export const fetchSectors = () => request<Sector[]>("/api/v1/admin/sectors")

export const drawSector = ({ id, areas }: { id: string; areas: string[] }) =>
  request<null>(`/api/v1/admin/sectors/${id}/areas`, {
    method: "PUT",
    body: { areas },
  })
