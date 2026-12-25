import type { Account } from "@/features/auth/api/session"
import { request } from "@/lib/api"

type Someone = Pick<Account, "displayName" | "code">

export type Invitation = {
  id: string
  /** Who it is for, as written by the person who created it. */
  invitee: string
  status: "PENDING" | "USED" | "EXPIRED" | "CANCELLED"
  expiresAt: string
  createdBy: Someone
  usedBy: Someone | null
}

/** The code only comes in this answer: the server does not keep it. */
export type NewInvitation = Pick<Invitation, "id" | "invitee" | "expiresAt"> & {
  code: string
}

const invitations = "/api/v1/admin/invitations"

export const fetchInvitations = () => request<Invitation[]>(invitations)

export const createInvitation = (invitee: string) =>
  request<NewInvitation>(invitations, { method: "POST", body: { invitee } })

export const cancelInvitation = (id: string) =>
  request<null>(`${invitations}/${id}`, { method: "DELETE" })

export const acceptInvitation = (code: string) =>
  request<Account>("/api/v1/me/invitation", { method: "POST", body: { code } })
