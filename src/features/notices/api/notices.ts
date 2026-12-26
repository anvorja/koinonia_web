import { request } from "@/lib/api"

/** The server writes the words, so a new kind can be read before this knows it. */
export type Notice = {
  id: string
  kind: string
  title: string
  text: string
  createdAt: string
  read: boolean
}

export type Inbox = { unread: number; notices: Notice[] }

export const fetchInbox = () => request<Inbox>("/api/v1/me/notices")

/** @param until when the newest one on the screen was sent */
export const markNoticesRead = (until: string) =>
  request<null>("/api/v1/me/notices/read", { method: "PUT", body: { until } })
