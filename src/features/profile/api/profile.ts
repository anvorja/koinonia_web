import type { Account } from "@/features/auth/api/session"
import { request } from "@/lib/api"

export const updateDisplayName = (displayName: string) =>
  request<Account>("/api/v1/me/profile", {
    method: "PATCH",
    body: { displayName },
  })
