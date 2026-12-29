import { request } from "@/lib/api"

export type Purpose =
  | "PERSONAL_DATA"
  | "CHURCH_CONTACT"
  | "COMMUNITY_PROFILE"
  | "COMMUNITY_NEIGHBORHOOD"
  | "COMMUNITY_MEMBERSHIP"
  | "COMMUNITY_TALENTS"
  | "COMMUNITY_NEARBY"
  | "ASSISTANT"

export type Choice = {
  purpose: Purpose
  audience: "CHURCH_OFFICE" | "COMMUNITY"
  requires: Purpose | null
  status: "NOT_GIVEN" | "GIVEN" | "WITHDRAWN" | "RENEWAL_NEEDED"
}

export type Decision = {
  purpose: Purpose
  granted: boolean
  policyVersion: number
  origin: "WEB" | "MOBILE"
  at: string
}

export type Privacy = {
  /** Null while the church has not published a policy. */
  policyVersion: number | null
  choices: Choice[]
  history: Decision[]
}

export type Policy = {
  version: number
  title: string
  body: string
  publishedAt: string
}

export const fetchPolicy = () => request<Policy>("/api/v1/privacy/policy")

export const fetchPrivacy = () => request<Privacy>("/api/v1/me/privacy")

export const decide = ({
  purpose,
  granted,
  policyVersion,
}: {
  purpose: Purpose
  granted: boolean
  policyVersion: number | null
}) =>
  request<Privacy>(`/api/v1/me/privacy/${purpose}`, {
    method: "PUT",
    body: { granted, policyVersion },
  })
