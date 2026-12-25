import { request } from "@/lib/api"

export type WelcomeText = { title: string; summary: string; body: string }

export type WelcomeDraft = WelcomeText & {
  version: number
  writtenBy: string | null
  writtenAt: string
}

export type ManagedText = {
  slug: string
  approved: WelcomeText | null
  approvedAt: string | null
  /** Anyone can read the approved text now. */
  visible: boolean
  draft: WelcomeDraft | null
}

const texts = "/api/v1/admin/welcome"
const one = (slug: string) => `${texts}/${encodeURIComponent(slug)}`

export const fetchManagedTexts = () => request<ManagedText[]>(texts)

export const createText = (text: WelcomeText) =>
  request<{ slug: string }>(texts, {
    method: "POST",
    body: { ...text, version: 0 },
  })

export const writeDraft = ({
  slug,
  text,
  version,
}: {
  slug: string
  text: WelcomeText
  version: number
}) =>
  request<null>(`${one(slug)}/draft`, {
    method: "PUT",
    body: { ...text, version },
  })

type Target = { slug: string; version: number }

export const discardDraft = ({ slug, version }: Target) =>
  request<null>(`${one(slug)}/draft?version=${version}`, { method: "DELETE" })

export const approveDraft = ({ slug, version }: Target) =>
  request<null>(`${one(slug)}/publication`, {
    method: "POST",
    body: { version },
  })

export const hideText = (slug: string) =>
  request<null>(`${one(slug)}/publication`, { method: "DELETE" })

export const sortTexts = (slugs: string[]) =>
  request<null>(`${texts}/order`, { method: "PUT", body: { slugs } })
