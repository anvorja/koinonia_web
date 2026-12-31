import type { Account } from "@/features/auth/api/session"
import { request } from "@/lib/api"

/** What the server answers when the person closed their own account. */
export const CLOSED_BY_OWNER = "ACCOUNT_CLOSED_BY_OWNER"

export const closeOwnAccount = (word: string) =>
  request<null>("/api/v1/me/closure", { method: "POST", body: { word } })

export const recoverOwnAccount = () =>
  request<null>("/api/v1/me/closure", { method: "DELETE" })

export const updateDisplayName = (displayName: string) =>
  request<Account>("/api/v1/me/profile", {
    method: "PATCH",
    body: { displayName },
  })
