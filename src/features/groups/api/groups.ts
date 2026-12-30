import { request } from "@/lib/api"

export type Day =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY"

/** How often they meet. */
export type Rhythm =
  "EVERY_WEEK" | "TWICE_A_MONTH" | "ONCE_A_MONTH" | "LAST_WEEK"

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
  rhythm: Rhythm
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
  /** The church stopped it for a while. */
  paused: boolean
  /** Only for its leader. */
  pausedWhy: string | null
  note: string | null
  status: MemberStatus | null
  leading: boolean
  hosting: boolean
  proposed: boolean
  waiting: number
  /** WhatsApp group; only for those who are in. */
  chat: string | null
  version: number
}

export type GroupDetails = {
  name: string
  about: string
  zone: string
  day: Day
  time: string
  capacity: number
  rhythm: Rhythm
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

/** Without the address nor who is in it. */
export type OfficialGroup = Omit<Described, "about"> & {
  capacity: number
  people: number
  leaders: (string | null)[]
  paused: boolean
  pausedWhy: string | null
  /** The reader leads it. */
  own: boolean
  version: number
}

export type Meeting = {
  /** YYYY-MM-DD */
  day: string
  /** HH:mm in the church's time. */
  time: string
  topic: string | null
  /** On another day than the usual one. */
  extra: boolean
  cancelled: boolean
  /** What this person said; null when nothing. */
  going: boolean | null
  /** Only for the leader. */
  replies: { going: string[]; notGoing: string[] } | null
}

export type Agenda = {
  meetings: Meeting[]
  leading: boolean
  /** May say whether they go. */
  member: boolean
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

/** Without a link there is no WhatsApp group. */
export const linkGroupChat = ({ id, link }: { id: string; link: string }) =>
  request<null>(`${base}/${id}/chat`, { method: "PUT", body: { link } })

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

export const fetchOfficialGroups = () =>
  request<OfficialGroup[]>(`${queue}/official`)

export const pauseGroup = ({ id, ...body }: Versioned & { reason: string }) =>
  request<null>(`${queue}/${id}/pause`, { method: "POST", body })

export const resumeGroup = ({ id, version }: Versioned) =>
  request<null>(`${queue}/${id}/resumption`, {
    method: "POST",
    body: { version },
  })

export const changeLeader = ({ id, code }: { id: string; code: string }) =>
  request<null>(`${queue}/${id}/leader`, { method: "PUT", body: { code } })

export const fetchMeetings = (id: string) =>
  request<Agenda>(`${base}/${id}/meetings`)

export type MeetingChange = {
  time: string
  topic: string
  cancelled: boolean
}

type MeetingDay = { id: string; day: string }

export const planMeeting = ({ id, day, ...body }: MeetingDay & MeetingChange) =>
  request<null>(`${base}/${id}/meetings/${day}`, { method: "PUT", body })

/** Without an answer, it takes back the one before. */
export const answerMeeting = ({
  id,
  day,
  going,
}: MeetingDay & { going: boolean | null }) =>
  request<null>(
    `${base}/${id}/meetings/${day}/attendance`,
    going === null ? { method: "DELETE" } : { method: "PUT", body: { going } }
  )
