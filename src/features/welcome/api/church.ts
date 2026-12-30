import { request } from "@/lib/api"

export type Church = {
  name: string
  address: string
  phone: string
  whatsapp: string
  email: string
  website: string
  networks: { name: string; link: string }[]
  pastor: string
  schedule: { day: string; meetings: { name: string; time: string }[] }[]
  about: { title: string; text: string }[]
  office: {
    /** Empty while the office has not said it. */
    hours: { days: string; time: string }[]
    closures: { text: string; reason: string; near: boolean }[]
    /** Today it does not attend, although its week says so. */
    closed: boolean
  }
  principles: { kind: string; title: string; verse: string; text: string }[]
}

export const fetchChurch = () => request<Church>("/api/v1/welcome/church")

/** Null when this server has no group. */
export const fetchChurchGroup = () =>
  request<{ link: string | null }>("/api/v1/me/church-group")
