import { request } from "@/lib/api"

export type ChurchEvent = {
  id: string
  title: string
  description: string | null
  startsAt: string
  endsAt: string
  place: string | null
  audience: "PUBLIC" | "COMMUNITY"
}

export const fetchEvents = () => request<ChurchEvent[]>("/api/v1/events")
