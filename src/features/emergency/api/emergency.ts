import { request } from "@/lib/api"

export type Need =
  | "FOOD"
  | "LODGING"
  | "TRANSPORT"
  | "MEDICINES"
  | "CLOTHES"
  | "COMPANY"
  | "OTHER"

export type Aid = "LODGING" | "CAR" | "FOOD" | "HANDS"

export type Bulletin = {
  id: string
  text: string
  /** The authority, or null when the church says it. */
  source: string | null
  link: string | null
  at: string
}

export type OwnAnswer = {
  well: boolean
  needs: Need[]
  people: number
  place: string | null
  note: string | null
  helped: boolean
}

export type OwnOffer = { aids: Aid[]; details: string | null }

export type OpenEmergency = {
  id: string
  title: string
  zone: string
  closedZones: string | null
  openedAt: string
  bulletins: Bulletin[]
  answer: OwnAnswer | null
  offer: OwnOffer | null
  /** Someone is on the way to the reader. */
  coming: boolean
}

export type Missing = "CONSENT" | "ADULT"

export type CurrentEmergencies = {
  open: OpenEmergency[]
  need: Missing | null
  mayOpen: boolean
}

export type EmergencyTask = {
  id: string
  emergency: string
  zone: string
  closedZones: string | null
  /** By the reader. */
  accepted: boolean
  /** Everyone accepted. Before that, nobody knows whom it is for. */
  going: boolean
  helpers: string[]
  name: string | null
  needs: Need[]
  people: number | null
}

export type LedEmergency = {
  id: string
  title: string
  zone: string
  closedZones: string | null
  openedAt: string
  closedAt: string | null
  summary: {
    safe: number
    asked: number
    helped: number
    people: number
    offers: number
  } | null
  version: number
}

export type Helper = { id: string; name: string; code: string | null }

export type HelpRequest = {
  accountId: string
  name: string
  needs: Need[]
  people: number
  place: string | null
  note: string | null
  helped: boolean
  at: string
  sent: {
    id: string
    going: boolean
    helpers: { name: string; accepted: boolean }[]
  } | null
}

export type EmergencyBoard = {
  emergency: LedEmergency
  bulletins: Bulletin[]
  well: number
  people: number
  requests: HelpRequest[]
  offers: {
    accountId: string
    name: string
    aids: Aid[]
    details: string | null
  }[]
  helpers: Helper[]
  team: Helper[]
  trusted: Helper[]
  /** The reader decides who else sees this. */
  pastor: boolean
}

const own = "/api/v1/me/emergencies"
const tasks = "/api/v1/me/emergency-tasks"
const lead = "/api/v1/emergencies"
const send = <T = void>(
  method: "POST" | "PUT" | "DELETE",
  url: string,
  body?: unknown
) => request<T>(url, { method, body })

export const fetchEmergencies = () =>
  request<CurrentEmergencies>("/api/v1/community/emergencies")

export type AnswerDraft = {
  well: boolean
  needs: Need[]
  people: number
  place: string
  note: string
}

export const answerEmergency = ({
  id,
  ...body
}: AnswerDraft & { id: string }) => send("PUT", `${own}/${id}/answer`, body)

export const forgetAnswer = (id: string) =>
  send("DELETE", `${own}/${id}/answer`)

export const offerHelp = ({
  id,
  ...body
}: {
  id: string
  aids: Aid[]
  details: string
}) => send("PUT", `${own}/${id}/offer`, body)

export const withdrawOffer = (id: string) =>
  send("DELETE", `${own}/${id}/offer`)

export const fetchTasks = () => request<EmergencyTask[]>(tasks)

export const answerTask = ({ id, going }: { id: string; going: boolean }) =>
  send("POST", `${tasks}/${id}/answer`, { going })

export const readPlace = (id: string) =>
  request<{ place: string | null; note: string | null }>(`${tasks}/${id}/place`)

export const finishTask = (id: string) => send("POST", `${tasks}/${id}/end`)

export const fetchLed = () => request<LedEmergency[]>(lead)

export const openEmergency = (body: {
  title: string
  zone: string
  closedZones: string
  message: string
}) => send<{ id: string }>("POST", lead, body)

export const fetchBoard = (id: string) =>
  request<EmergencyBoard>(`${lead}/${id}`)

export const publishBulletin = ({
  id,
  ...body
}: {
  id: string
  text: string
  official: boolean
  source: string
  link: string
  tellAll: boolean
}) => send("POST", `${lead}/${id}/bulletins`, body)

export const changeClosedZones = ({
  id,
  ...body
}: {
  id: string
  closedZones: string
  version: number
}) => send("PUT", `${lead}/${id}/closed-zones`, body)

export const closeEmergency = ({
  id,
  version,
}: {
  id: string
  version: number
}) => send("POST", `${lead}/${id}/close`, { version })

type Member = { id: string; accountId: string }

export const letIn = ({ id, accountId }: Member) =>
  send("PUT", `${lead}/${id}/team/${accountId}`)

export const takeOut = ({ id, accountId }: Member) =>
  send("DELETE", `${lead}/${id}/team/${accountId}`)

export const sendHelpers = ({
  id,
  ...body
}: Member & { helpers: string[]; safe: boolean }) =>
  send("POST", `${lead}/${id}/tasks`, body)

export const callOff = ({ id, taskId }: { id: string; taskId: string }) =>
  send("DELETE", `${lead}/${id}/tasks/${taskId}`)
