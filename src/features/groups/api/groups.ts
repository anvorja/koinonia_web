import { request } from "@/lib/api"

export type Day =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY"

export type MemberStatus = "ASKED" | "IN" | "DECLINED"

/** What the person still has to do before proposing or joining. */
export type Need = "CONSENT" | "ADULT"

type Described = {
  id: string
  name: string
  about: string
  zone: string
  day: Day
  /** HH:mm in the church's time. */
  time: string
}

/** What the community sees: never the address. */
export type CommunityGroup = Described & {
  spots: number
  leaders: (string | null)[]
  status: MemberStatus | null
  leading: boolean
}

export type Board = { groups: CommunityGroup[]; need: Need | null }

export type OwnGroup = Described & {
  capacity: number
  spots: number
  leaders: (string | null)[]
  /** Null when nobody offers their home, or this person may not know who. */
  host: string | null
  hostAgreed: boolean
  /** Null when nobody wrote it, or this person may not know it. */
  place: string | null
  state: "PROPOSED" | "RETURNED" | "REJECTED" | "OFFICIAL"
  note: string | null
  status: MemberStatus | null
  leading: boolean
  hosting: boolean
  proposed: boolean
  waiting: number
  version: number
}

export type GroupDetails = {
  name: string
  about: string
  zone: string
  day: Day
  time: string
  capacity: number
}

/** The code of who offers their home, or the address when it is one's own. */
export type GroupHome = { hostCode: string; place: string }

export type GroupMember = {
  accountId: string
  name: string | null
  code: string
  status: MemberStatus
  message: string | null
  since: string
}

export type WaitingGroup = Described & {
  capacity: number
  proposer: string | null
  host: string | null
  hostAgreed: boolean
  place: string | null
  own: boolean
  /** Official groups of the same neighborhood. */
  neighbors: { name: string; spots: number }[]
  createdAt: string
  version: number
}

type Versioned = { id: string; version: number }

const board = "/api/v1/community/groups"
const base = "/api/v1/groups"
const queue = "/api/v1/admin/groups"

export const fetchGroups = () => request<Board>(board)

export const askToJoin = ({ id, message }: { id: string; message: string }) =>
  request<null>(`${board}/${id}/membership`, {
    method: "POST",
    body: { message },
  })

export const leaveGroup = (id: string) =>
  request<null>(`${board}/${id}/membership`, { method: "DELETE" })

export const fetchOwnGroups = () => request<OwnGroup[]>("/api/v1/me/groups")

export const proposeGroup = (body: GroupDetails & GroupHome) =>
  request<{ id: string }>(`${base}/proposals`, { method: "POST", body })

export const editGroup = ({ id, ...body }: GroupDetails & Versioned) =>
  request<null>(`${base}/${id}`, { method: "PUT", body })

export const moveGroup = ({ id, ...body }: GroupHome & Versioned) =>
  request<null>(`${base}/${id}/home`, { method: "PUT", body })

export const withdrawGroup = (id: string) =>
  request<null>(`${base}/${id}`, { method: "DELETE" })

export const hostGroup = ({ id, place }: { id: string; place: string }) =>
  request<null>(`${base}/${id}/hosting`, { method: "PUT", body: { place } })

export const stopHosting = (id: string) =>
  request<null>(`${base}/${id}/hosting`, { method: "DELETE" })

export const fetchMembers = (id: string) =>
  request<GroupMember[]>(`${base}/${id}/members`)

type Member = { id: string; accountId: string }

export const answerMember = ({
  id,
  accountId,
  accepted,
}: Member & { accepted: boolean }) =>
  request<null>(`${base}/${id}/members/${accountId}/answer`, {
    method: "POST",
    body: { accepted },
  })

export const removeMember = ({ id, accountId }: Member) =>
  request<null>(`${base}/${id}/members/${accountId}`, { method: "DELETE" })

export const fetchWaitingGroups = () => request<WaitingGroup[]>(queue)

export type Decision = "approval" | "return" | "rejection"

export const decideGroup = ({
  id,
  decision,
  ...body
}: Versioned & { decision: Decision; reason?: string }) =>
  request<null>(`${queue}/${id}/${decision}`, { method: "POST", body })
