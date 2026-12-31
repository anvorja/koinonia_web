import { request } from "@/lib/api"

export type AdKind = "BUSINESS" | "JOB"
export type Contract =
  "INDEFINITE" | "FIXED_TERM" | "TASK" | "SERVICES" | "APPRENTICE" | "BY_DAY"
export type AdStatus = "WAITING" | "PUBLISHED" | "REJECTED" | "CLOSED"
export type ApplicationStatus = "SENT" | "CHOSEN" | "DECLINED"

/** A business has `paid` and maybe `contact`. A job has the other four. */
export type AdDetails = {
  kind: AdKind
  title: string
  about: string
  neighborhood: string
  paid: boolean | null
  contact: string | null
  employer: string | null
  schedule: string | null
  contract: Contract | null
  pay: string | null
}

export type Ad = AdDetails & {
  id: string
  owner: string
  ownerId: string
  lastDay: string | null
}

export type OwnAd = AdDetails & {
  id: string
  status: AdStatus
  answer: string | null
  lastDay: string | null
  /** Nobody sees it because its time passed. */
  lapsed: boolean
  mayConfirm: boolean
  applications: number
  version: number
}

export type SentApplication = {
  id: string
  jobId: string
  title: string
  employer: string
  message: string
  sharesPhone: boolean
  status: ApplicationStatus
  reply: string | null
  closed: boolean
  createdAt: string
}

export type ReceivedApplication = {
  id: string
  name: string
  accountId: string
  message: string
  phone: string | null
  status: ApplicationStatus
  reply: string | null
  createdAt: string
}

export type Market = {
  need: "CONSENT" | "ADULT" | null
  office: boolean
  ads: Ad[]
  own: OwnAd[]
  applications: SentApplication[]
}

export type AdRow = {
  ad: Ad
  status: AdStatus
  applications: number
  own: boolean
  version: number
}

const ads = "/api/v1/me/ads"
const office = "/api/v1/admin/market"
const send = (method: "POST" | "PUT" | "DELETE", url: string, body?: unknown) =>
  request<void>(url, { method, body })

export const fetchMarket = () => request<Market>("/api/v1/community/market")

/** A new one, or a correction. */
export const saveAd = ({
  known,
  ...details
}: AdDetails & { known: { id: string; version: number } | null }) =>
  known
    ? send("PUT", `${ads}/${known.id}`, { ...details, version: known.version })
    : send("POST", ads, details)

type Seen = { id: string; version: number }

export const confirmAd = ({ id, version }: Seen) =>
  send("POST", `${ads}/${id}/confirm`, { version })

export const closeAd = ({ id, version }: Seen) =>
  send("POST", `${ads}/${id}/close`, { version })

export const fetchReceived = (id: string) =>
  request<ReceivedApplication[]>(`${ads}/${id}/applications`)

export const answerApplication = ({
  id,
  ...body
}: {
  id: string
  chosen: boolean
  reply: string | null
}) => send("POST", `/api/v1/me/received-applications/${id}/answer`, body)

export const applyToJob = ({
  id,
  ...body
}: {
  id: string
  message: string
  sharesPhone: boolean
}) => send("POST", `/api/v1/community/jobs/${id}/applications`, body)

export const withdrawApplication = (id: string) =>
  send("DELETE", `/api/v1/me/applications/${id}`)

export const fetchMarketBoard = () => request<AdRow[]>(office)

export const decideAd = ({
  id,
  ...body
}: Seen & { publish: boolean; reason: string | null }) =>
  send("POST", `${office}/ads/${id}/decision`, body)

/** Only the super administrator, and only what is published. */
export const takeDownAd = ({ id, reason }: { id: string; reason: string }) =>
  request<void>(`/api/v1/admin/market/ads/${id}/removal`, {
    method: "POST",
    body: { reason },
  })
