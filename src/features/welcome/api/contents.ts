import { request } from "@/lib/api"

export type WelcomeContent = {
  slug: string
  title: string
  summary: string
  body: string
}

export const fetchWelcomeContents = () =>
  request<WelcomeContent[]>("/api/v1/welcome/contents")
