import { request } from "@/lib/api"

export type TalentKind = "PROFESSION" | "TRADE" | "TALENT" | "INTEREST"

export type TalentCategory =
  | "HOME_REPAIR"
  | "TECHNOLOGY"
  | "EDUCATION"
  | "HEALTH"
  | "MUSIC"
  | "ARTS"
  | "FOOD"
  | "BUSINESS"
  | "LEGAL"
  | "TRANSPORT"
  | "CARE"
  | "BEAUTY"
  | "OTHER"

export type Terms = "NOT_OFFERED" | "VOLUNTEER" | "PAID" | "BOTH"

export type TalentDraft = {
  kind: TalentKind
  category: TalentCategory
  title: string
  description: string | null
  terms: Terms
}

/** What the community sees. Verified means that the church saw a document. */
export type Talent = TalentDraft & { id: string; verified: boolean }

export type OwnTalent = TalentDraft & {
  id: string
  review: "NONE" | "ASKED" | "VERIFIED" | "REJECTED"
  /** Why the church could not confirm it. */
  answer: string | null
  version: number
}

export type OwnTalents = {
  /** Whether the community sees them now. */
  shown: boolean
  talents: OwnTalent[]
}

export type FoundTalent = {
  talent: Talent
  accountId: string
  displayName: string | null
  neighborhood: string | null
}

export type TalentPage = { found: FoundTalent[]; next: string | null }

export type TalentReview = Omit<TalentDraft, "terms"> & {
  id: string
  version: number
  accountId: string
  displayName: string | null
  code: string
}

const own = "/api/v1/me/talents"
const reviews = "/api/v1/admin/talent-reviews"

export const fetchOwnTalents = () => request<OwnTalents>(own)

export const addTalent = (body: TalentDraft) =>
  request<OwnTalents>(own, { method: "POST", body })

export const editTalent = ({
  id,
  ...body
}: TalentDraft & { id: string; version: number }) =>
  request<OwnTalents>(`${own}/${id}`, { method: "PUT", body })

export const deleteTalent = (id: string) =>
  request<null>(`${own}/${id}`, { method: "DELETE" })

export const askReview = (id: string) =>
  request<OwnTalents>(`${own}/${id}/review`, { method: "POST" })

/** @param filters as they are in the address of the page */
export const searchTalents = (filters: string, after: string | null) => {
  const query = new URLSearchParams(filters)
  if (after) query.set("after", after)
  return request<TalentPage>(`/api/v1/community/talents?${query}`)
}

export const fetchPersonTalents = (accountId: string) =>
  request<Talent[]>(
    `/api/v1/community/people/${encodeURIComponent(accountId)}/talents`
  )

export const fetchTalentReviews = () => request<TalentReview[]>(reviews)

export const answerReview = ({
  id,
  ...body
}: {
  id: string
  accepted: boolean
  note: string
  version: number
}) => request<null>(`${reviews}/${id}`, { method: "POST", body })
