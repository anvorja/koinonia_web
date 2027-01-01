import { request, requestFile } from "@/lib/api"

export type Backups = {
  /** This server can make copies. */
  ready: boolean
  /** Until when the last code of the authenticator app serves. */
  codeUntil: string | null
  devices: {
    id: string
    name: string
    createdAt: string
    /** A new one waits a day, unless another one confirmed it. */
    usableFrom: string
    lastUsedAt: string | null
  }[]
  /** Only for this window of the browser. */
  permitUntil: string | null
  /** This window waits for the app, which has to write the number. */
  request: { number: string; until: string } | null
  /** One copy a day: from when the next one. */
  nextAt: string | null
}

export type BackupEvent = {
  id: string
  kind:
    | "DEVICE_ADDED"
    | "DEVICE_REMOVED"
    | "REFUSED"
    | "REQUESTED"
    | "PERMITTED"
    | "COPY_MADE"
  at: string
  by: string | null
  code: string | null
  /** The one that confirmed. */
  device: string | null
  browser: string
  system: string
  address: string
  copy: {
    name: string
    size: number
    digest: string
    delivered: boolean
  } | null
}

/** Everything in base64url. */
export type Question = {
  challenge: string
  site: string
  account: string
  handles: string[]
}

const path = "/api/v1/admin/backups"
const post = <T>(end: string, body?: unknown) =>
  request<T>(`${path}/${end}`, { method: "POST", body })

export const fetchBackups = () => request<Backups>(path)
export const fetchHistory = () => request<BackupEvent[]>(`${path}/history`)
export const askDevice = () => post<Question>("devices/question")
export const addDevice = (body: unknown) => post<null>("devices", body)
export const removeDevice = (id: string) =>
  request<null>(`${path}/devices/${id}`, { method: "DELETE" })
export const askPermit = () => post<Question>("permit/question")
export const sendPermit = (body: unknown) => post<null>("permit", body)
export const requestCopy = () => post<null>("request")
export const cancelRequest = () =>
  request<null>(`${path}/request`, { method: "DELETE" })
export const forbidCopy = () =>
  request<null>(`${path}/permit`, { method: "DELETE" })
/** @param name with which it will be kept: it stays in the record */
export const fetchCopy = (name: string) =>
  requestFile(`${path}/copies`, { method: "POST", body: { name } })
