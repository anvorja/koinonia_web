import { request } from "@/lib/api"

export type Area = "STUDY" | "WORK" | "TRADE"
export type Review = "WAITING" | "PUBLISHED" | "REJECTED" | "CANCELLED"
export type MentoringStatus =
  "ASKED" | "PROPOSED" | "ACTIVE" | "DECLINED" | "ENDED"

export type Ward = { id: string; name: string }

/** Hours are those of the church, written without zone. */
type When = { startsAt: string; endsAt: string }

export type Seat = {
  id: string
  minorId: string | null
  minorName: string | null
  /** Position in the waiting list. 0 with a place. */
  waiting: number
}

export type Workshop = When & {
  id: string
  title: string
  about: string
  place: string
  capacity: number
  host: string
  hostId: string
  mine: boolean
  open: boolean
  free: number
  waiting: number
  minors: boolean
  /** Minors may sign up today. */
  minorsNow: boolean
  status: Review
  answer: string | null
  version: number
  seats: Seat[]
}

export type Mentor = {
  id: string
  name: string
  areas: Area[]
  about: string
  free: number
  minors: boolean
}

export type MentorOffer = {
  areas: Area[]
  about: string
  places: number
  minors: boolean
  status: Review
  answer: string | null
}

export type Mentoring = {
  id: string
  /** The reader is the mentor. */
  guiding: boolean
  other: string
  otherId: string
  minor: boolean
  minorName: string | null
  topic: string
  weeks: number
  status: MentoringStatus
  endsOn: string | null
  createdAt: string
  /** The mentor may not be with minors today. */
  paused: boolean
  phone: string | null
  version: number
}

export type Learning = {
  need: "CONSENT" | "ADULT" | null
  office: boolean
  mayTeachMinors: boolean
  minors: Ward[]
  workshops: Workshop[]
  mentors: Mentor[]
  offer: MentorOffer | null
  mentorings: Mentoring[]
}

export type Guest = {
  id: string
  adult: string
  minor: boolean
  minorName: string | null
  waiting: boolean
}

export type LearningBoard = {
  workshops: (When & {
    id: string
    title: string
    about: string
    place: string
    capacity: number
    minors: boolean
    host: string
    status: Review
    signedUp: number
    own: boolean
    version: number
  })[]
  mentors: {
    id: string
    name: string
    areas: Area[]
    about: string
    places: number
    minors: boolean
    status: Review
    own: boolean
    version: number
  }[]
  mentorings: {
    id: string
    mentor: string
    person: string
    minor: boolean
    topic: string
    status: MentoringStatus
    endsOn: string | null
    paused: boolean
    own: boolean
  }[]
}

const workshops = "/api/v1/me/workshops"
const mentorings = "/api/v1/me/mentorings"
const office = "/api/v1/admin/learning"
const send = (method: "POST" | "PUT" | "DELETE", url: string, body?: unknown) =>
  request<void>(url, { method, body })

export const fetchLearning = () =>
  request<Learning>("/api/v1/community/learning")

export type WorkshopDraft = When & {
  title: string
  about: string
  place: string
  capacity: number
  minors: boolean
}

/** A new one, or a correction of one that was not published. */
export const saveWorkshop = ({
  known,
  ...draft
}: WorkshopDraft & { known: { id: string; version: number } | null }) =>
  known
    ? send("PUT", `${workshops}/${known.id}`, {
        ...draft,
        version: known.version,
      })
    : send("POST", workshops, draft)

export const cancelWorkshop = ({
  id,
  ...body
}: {
  id: string
  reason: string
  version: number
}) => send("POST", `${workshops}/${id}/cancel`, body)

export const signUp = ({
  id,
  minorId,
}: {
  id: string
  minorId: string | null
}) => send("POST", `${workshops}/${id}/seats`, { minorId })

export const leaveWorkshop = ({ id, seatId }: { id: string; seatId: string }) =>
  send("DELETE", `${workshops}/${id}/seats/${seatId}`)

/** The office and who teaches read the same list by different ways. */
export const fetchGuests = (id: string, byOffice: boolean) =>
  request<Guest[]>(
    byOffice ? `${office}/workshops/${id}/guests` : `${workshops}/${id}/guests`
  )

export const offerMentor = (body: {
  areas: Area[]
  about: string
  places: number
  minors: boolean
}) => send("PUT", "/api/v1/me/mentor", body)

export const withdrawMentor = () => send("DELETE", "/api/v1/me/mentor")

type Terms = { topic: string; weeks: number; sharesPhone: boolean }

export const askMentor = ({
  mentorId,
  ...body
}: Terms & { mentorId: string; minorId: string | null }) =>
  send("POST", `/api/v1/community/mentors/${mentorId}/requests`, body)

/** With the same topic and time it is accepted. With others, they are proposed. */
export const answerMentoring = ({
  id,
  ...body
}: Terms & { id: string; version: number }) =>
  send("POST", `${mentorings}/${id}/answer`, body)

export const closeMentoring = ({
  id,
  version,
}: {
  id: string
  version: number
}) => send("POST", `${mentorings}/${id}/close`, { version })

export const fetchLearningBoard = () => request<LearningBoard>(office)

export const decideLearning = ({
  kind,
  id,
  ...body
}: {
  kind: "workshops" | "mentors"
  id: string
  publish: boolean
  reason: string | null
  version: number
}) => send("POST", `${office}/${kind}/${id}/decision`, body)

export const stopMentoring = (id: string) =>
  send("POST", `${office}/mentorings/${id}/stop`)

/** Only the super administrator, and only what is published. */
export const takeDownLearning = ({
  kind,
  id,
  reason,
}: {
  kind: "workshops" | "mentors"
  id: string
  reason: string
}) =>
  request<void>(`/api/v1/admin/learning/${kind}/${id}/removal`, {
    method: "POST",
    body: { reason },
  })
