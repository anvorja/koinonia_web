import type { Day, Rhythm } from "@/features/groups/api/groups"
import { request } from "@/lib/api"

export type Goal = "NEW_GROUP" | "SPREAD" | "GAPS"

/** When the group would meet. */
export type Slot = { day: Day; time: string; rhythm: Rhythm }

export type Search = Slot & { goal: Goal }

/** A day when more homes would work, at the same hour. */
export type OtherDay = { day: Day; rhythm: Rhythm; homes: number }

/** A home where a group could begin. The server writes why, with fixed phrases. */
export type ChosenHome = {
  offerId: string
  host: string | null
  area: string | null
  people: number
  room: number
  /** In meters. */
  average: number
  within: number
  askFirst: boolean
  why: string[]
}

export type Option = {
  title: string
  /** Null, like the other numbers of people, when they are few. */
  seated: number | null
  pending: number | null
  average: number
  homes: ChosenHome[]
  groups: { id: string; name: string; people: number | null }[]
}

export type Zone = {
  area: string | null
  people: number
  homes: number
  close: number
}

export type GroupPlan = {
  /** Only a pastor prepares groups. */
  decides: boolean
  /** With fewer people than this the number is hidden. */
  minimum: number
  waiting: number | null
  unplaced: number | null
  offered: number
  fit: number
  others: OtherDay[]
  options: Option[]
  zones: Zone[]
  scattered: number | null
}

export type HomeCall = { id: string; area: string; lastDay: string }

export type PlannerSettings = {
  reach: number
  nearReach: number
  least: number
  ideal: number
  most: number
  rest: number
  version: number
}

const plans = "/api/v1/admin/group-plans"
const calls = "/api/v1/admin/home-calls"

export const planGroups = (body: Search) =>
  request<GroupPlan>(plans, { method: "POST", body })

export const prepareGroup = ({
  offerId,
  ...body
}: Slot & { offerId: string; name: string; leaderCode: string }) =>
  request<null>(`${plans}/homes/${offerId}`, { method: "POST", body })

export const tellSeekers = (groupId: string) =>
  request<{ people: number | null }>(`${plans}/groups/${groupId}/notice`, {
    method: "POST",
  })

export const fetchCalls = () => request<HomeCall[]>(calls)

export const callForHomes = (area: string) =>
  request<null>(calls, { method: "POST", body: { area } })

export const closeCall = (id: string) =>
  request<null>(`${calls}/${id}`, { method: "DELETE" })

/** For the community: neighbourhoods where the church looks for homes. */
export const fetchOpenCalls = () =>
  request<string[]>("/api/v1/community/home-calls")

export const fetchPlannerSettings = () =>
  request<PlannerSettings>(`${plans}/settings`)

export const savePlannerSettings = (body: PlannerSettings) =>
  request<null>(`${plans}/settings`, { method: "PUT", body })
