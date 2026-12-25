import { request } from "@/lib/api"
import type { ScopeKind } from "@/lib/scopes"

export type Scope = {
  id: string
  kind: ScopeKind
  name: string
  leaders: { displayName: string | null; code: string }[]
}

const scopes = "/api/v1/admin/scopes"

export const fetchScopes = () => request<Scope[]>(scopes)

/** Only answers to its leaders and to those who choose them. */
export const fetchScope = (id: string) =>
  request<Scope>(`/api/v1/scopes/${encodeURIComponent(id)}`)

export const createScope = (body: { kind: ScopeKind; name: string }) =>
  request<Scope>(scopes, { method: "POST", body })

export const renameScope = ({ id, name }: { id: string; name: string }) =>
  request<null>(`${scopes}/${id}`, { method: "PATCH", body: { name } })

export const closeScope = (id: string) =>
  request<null>(`${scopes}/${id}`, { method: "DELETE" })
