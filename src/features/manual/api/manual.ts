import { request } from "@/lib/api"

export type Chapter = {
  title: string
  topics: { title: string; text: string }[]
}

/** Only the chapters for the roles of who asks. */
export const fetchManual = () => request<Chapter[]>("/api/v1/me/manual")
