import { request } from "@/lib/api"

export type Place = { latitude: number; longitude: number }

/** The exact distance is never said. */
export type Closeness = "STEPS" | "HALF_KM" | "ONE_KM" | "TWO_KM" | "FIVE_KM"

export type OwnNearby = {
  /** The next thing to do before searching; null when nothing is missing. */
  need: "VERIFICATION" | "CONSENT" | "HOME" | "APPEAR" | "PROFILE" | null
  /** Exact: only its owner receives it. */
  home: Place | null
}

export type Neighbour = {
  accountId: string
  displayName: string | null
  /** Null when the person does not show it. */
  neighborhood: string | null
  /** It stands for the home of the person, which is somewhere else. */
  point: Place
  closeness: Closeness
}

/** What who watches over the community gets: they have no home here, so there is no distance. */
export type Watched = Omit<Neighbour, "closeness">

export type Watch = { people: Watched[]; more: boolean }

export type Found = { found: Neighbour[]; more: boolean }

export const fetchOwnNearby = () => request<OwnNearby>("/api/v1/me/nearby")

export const watchNearby = () => request<Watch>("/api/v1/admin/nearby")

export const markHome = (body: Place) =>
  request<OwnNearby>("/api/v1/me/nearby/home", { method: "PUT", body })

export const forgetHome = () =>
  request<null>("/api/v1/me/nearby/home", { method: "DELETE" })

export const searchNearby = (within: Closeness) =>
  request<Found>(`/api/v1/community/nearby?within=${within}`)
