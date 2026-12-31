import { request } from "@/lib/api"

export type Due = {
  kind: string
  title: string
  /** How long it is kept. */
  period: string
  amount: number
}

export type Review = {
  due: Due[]
  done: { title: string; amount: number; at: string }[]
}

const path = "/api/v1/admin/expired"

export const fetchReview = () => request<Review>(path)

export const eraseExpired = ({
  kind,
  ...body
}: {
  kind: string
  /** The one that was read: with another one, nothing is erased. */
  amount: number
  accepted: boolean
}) => request<null>(`${path}/${kind}/erasure`, { method: "POST", body })
