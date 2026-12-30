import type { Account } from "@/features/auth/api/session"
import type { Membership } from "@/features/people/api/people"
import { request } from "@/lib/api"
import type { Role } from "@/lib/roles"

export type RoleAssignment = {
  id: string
  role: Role
  /** Group, ministry or sector that it leads; null for the whole church. */
  scopeId: string | null
  scopeName: string | null
  /** Last day it works, as YYYY-MM-DD; null when it has no end date. */
  lastDay: string | null
}

export type Person = Pick<Account, "displayName" | "code" | "verification"> & {
  id: string
  self: boolean
  /** Named by the server configuration: nobody can change this account. */
  superAdmin: boolean
  suspended: boolean
  /** Only for those who may suspend. */
  suspension: {
    reason: string
    since: string
    /** Last day of the suspension; null until someone ends it. */
    lastDay: string | null
  } | null
  closed: boolean
  /** Until its last day it can be undone; then everything is erased. */
  closure: { reason: string; since: string; lastDay: string } | null
  roles: RoleAssignment[]
  /** Null while the office has not confirmed it, or for who does not keep that data. */
  relation: Membership | null
}

const accounts = "/api/v1/admin/accounts"

/** Everyone who has a role, or the people that match the text. */
export const fetchPeople = (text: string) =>
  request<Person[]>(`${accounts}?query=${encodeURIComponent(text)}`)

export type Grant = {
  personId: string
  role: Role
  scopeId: string | null
  lastDay: string | null
}

export const grantRole = ({ personId, ...body }: Grant) =>
  request<RoleAssignment>(`${accounts}/${personId}/roles`, {
    method: "POST",
    body,
  })

export type Removal = { personId: string; assignmentId: string }

export const removeRole = ({ personId, assignmentId }: Removal) =>
  request<null>(`${accounts}/${personId}/roles/${assignmentId}`, {
    method: "DELETE",
  })

export type VerificationChange = { personId: string; verified: boolean }

export const changeVerification = ({
  personId,
  verified,
}: VerificationChange) =>
  request<null>(`${accounts}/${personId}/verification`, {
    method: "PUT",
    body: { verified },
  })

export type Suspension = {
  personId: string
  reason: string
  lastDay: string | null
}

export const suspendAccount = ({ personId, ...body }: Suspension) =>
  request<null>(`${accounts}/${personId}/suspension`, {
    method: "PUT",
    body,
  })

export const reactivateAccount = (personId: string) =>
  request<null>(`${accounts}/${personId}/suspension`, { method: "DELETE" })

export type Closure = { personId: string; reason: string; code: string }

export const closeAccount = ({ personId, ...body }: Closure) =>
  request<null>(`${accounts}/${personId}/closure`, { method: "PUT", body })

export const removeAuthenticator = ({
  personId,
  code,
}: {
  personId: string
  code: string
}) =>
  request<null>(`${accounts}/${personId}/authenticator-removal`, {
    method: "POST",
    body: { code },
  })

export const reopenAccount = (personId: string) =>
  request<null>(`${accounts}/${personId}/closure`, { method: "DELETE" })

/** Who may know which account is the one of the super administrator. */
export type Audience = {
  roles: Role[]
  people: {
    id: string
    displayName: string | null
    code: string
    roles: Role[]
    chosen: boolean
  }[]
}

const audience = "/api/v1/admin/super-admin-audience"

export const fetchAudience = () => request<Audience>(audience)

export const saveAudience = (body: { roles: Role[]; people: string[] }) =>
  request<Audience>(audience, { method: "PUT", body })
