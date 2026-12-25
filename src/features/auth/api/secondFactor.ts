import { request } from "@/lib/api"

const path = "/bff/second-factor"

/** The key is shown once: neither the browser nor Koinonía keeps it. */
export type AuthenticatorKey = { secret: string; uri: string }

export const fetchSecondFactor = () => request<{ pending: boolean }>(path)

export const beginSecondFactor = () =>
  request<AuthenticatorKey>(path, { method: "POST" })

export const confirmSecondFactor = (code: string) =>
  request<null>(path, { method: "PUT", body: { code } })
