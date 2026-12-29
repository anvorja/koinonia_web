import { request } from "@/lib/api"

export type Channel = "WHATSAPP" | "CALL" | "IN_PERSON"

/** Ideas that the person chooses. Nobody marks progress. */
export type Interest = "KNOW" | "COMPANY" | "LEARN" | "TAKE_PART"

type Reached = {
  channel: Channel
  phone: string | null
  interests: Interest[]
}

export type Company = Reached & {
  message: string | null
  /** Nobody accompanies them yet. */
  waiting: boolean
  companion: string | null
  nextStep: string | null
  createdAt: string
}

export type CompanyRequest = Reached & { message: string; adult: boolean }

export type NewcomerCase = Reached & {
  id: string
  name: string | null
  /** A visitor without the application. */
  guest: boolean
  /** The reader accompanies them. Only then the phone and the texts come. */
  mine: boolean
  waiting: boolean
  companion: string | null
  message: string | null
  nextStep: string | null
  createdAt: string
  contactedAt: string | null
  version: number
}

export type NewcomerDesk = {
  cases: NewcomerCase[]
  /** Whom the reader may choose; empty when they do not. */
  team: { id: string; name: string | null }[]
}

export type Visitor = Reached & { name: string; allowed: boolean }

type Known = { id: string; version: number }

const own = "/api/v1/me/company"
const admin = "/api/v1/admin/newcomers"

export const fetchCompany = async () =>
  (await request<{ company: Company | null }>(own)).company

export const askForCompany = (body: CompanyRequest) =>
  request<void>(own, { method: "PUT", body })

export const leaveCompany = () => request<void>(own, { method: "DELETE" })

export const fetchNewcomers = () => request<NewcomerDesk>(admin)

export const registerVisitor = (body: Visitor) =>
  request<void>(admin, { method: "POST", body })

/** Without `accountId` it is the reader. */
export const giveCompany = ({
  id,
  accountId = null,
  version,
}: Known & { accountId?: string | null }) =>
  request<void>(`${admin}/${id}/companion`, {
    method: "PUT",
    body: { accountId, version },
  })

export const releaseCompany = ({ id, version }: Known) =>
  request<void>(`${admin}/${id}/release`, { method: "POST", body: { version } })

export const recordContact = ({
  id,
  nextStep,
  version,
}: Known & { nextStep: string }) =>
  request<void>(`${admin}/${id}/contact`, {
    method: "POST",
    body: { nextStep, version },
  })

export const endCompany = ({ id, version }: Known) =>
  request<void>(`${admin}/${id}/end`, { method: "POST", body: { version } })
