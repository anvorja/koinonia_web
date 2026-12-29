import type { Baptism, Membership } from "@/features/people/api/people"
import type { ImportJob } from "@/features/records/api/imports"
import type { Interest } from "@/features/newcomers/api/newcomers"
import { request } from "@/lib/api"
import type { Role } from "@/lib/roles"

export type Missing =
  "BIRTH_DATE" | "EMAIL" | "NEIGHBORHOOD" | "ACCOUNT" | "REVIEW"

/** Null when the server hides it because it is about too few people. */
export type Figure = number | null

export type Indicators = {
  /** Figures below this one are hidden. */
  minimum: number
  people: Figure
  membership: Record<Membership, Figure>
  baptism: Record<Baptism, Figure>
  missing: Record<Missing, Figure>
  /** Accounts, never hidden: who has each role is already in sight. */
  roles: { with: number; without: number; byRole: Record<Role, number> }
  lastImport: {
    finishedAt: string
    totals: NonNullable<ImportJob["totals"]>
  } | null
  at: string
}

/** How the community serves at this moment. */
export type ServiceSummary = {
  groups: { open: number; free: number; full: number }
  services: { open: number; free: number; empty: number; asked: Figure }
  trips: { open: number; free: number; asked: Figure }
  newcomers: {
    days: number
    arrived: Figure
    waiting: number
    silent: Figure
    talked: Figure
    interests: Record<Interest, Figure>
  }
  at: string
}

export const fetchServiceSummary = () =>
  request<ServiceSummary>("/api/v1/admin/service-summary")

export const fetchIndicators = () =>
  request<Indicators>("/api/v1/admin/indicators")
