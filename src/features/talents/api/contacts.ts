import { request } from "@/lib/api"

export type Contact = {
  id: string
  /** The one who looks at it asked for it. */
  sent: boolean
  /** Null when the other person no longer shows their profile. */
  accountId: string | null
  displayName: string | null
  talent: string
  message: string
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN" | "ENDED"
  answer: string | null
  /** Only while the other person shares it. */
  phone: string | null
  /** The one who looks at it shares their own. */
  sharing: boolean
  /** Whether it was done, as each one says. Null when they do not say. */
  done: boolean | null
  otherDone: boolean | null
  createdAt: string
}

const contacts = "/api/v1/connections"

export const fetchContacts = () => request<Contact[]>(contacts)

export const askContact = (body: {
  talentId: string
  message: string
  sharePhone: boolean
}) => request<null>(contacts, { method: "POST", body })

export const answerContact = ({
  id,
  ...body
}: {
  id: string
  accepted: boolean
  answer: string
  sharePhone: boolean
}) => request<null>(`${contacts}/${id}/answer`, { method: "POST", body })

export const sayResult = ({ id, done }: Pick<Contact, "id" | "done">) =>
  request<null>(`${contacts}/${id}/result`, { method: "PUT", body: { done } })

export const endContact = (id: string) =>
  request<null>(`${contacts}/${id}`, { method: "DELETE" })
