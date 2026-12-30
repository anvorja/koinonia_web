import { request } from "@/lib/api"

export type Day =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY"

export type OfficeHour = { day: Day; opens: string; closes: string }

export type ClosureDates = { from: string; to: string; reason: string }

export type Closure = ClosureDates & {
  id: string
  /** As anyone reads it. */
  text: string
}

export type ChurchText = {
  topic: "MISSION" | "VISION" | "HISTORY" | "MINISTRIES" | "LIVE"
  title: string
  text: string
  version: number
  changedAt: string | null
}

export type ManagedChurch = {
  texts: ChurchText[]
  hours: OfficeHour[]
  /** The ones that have not ended. */
  closures: Closure[]
}

const church = "/api/v1/admin/church"

export const fetchManagedChurch = () => request<ManagedChurch>(church)

export const writeChurchText = ({
  topic,
  text,
  version,
}: Pick<ChurchText, "topic" | "text" | "version">) =>
  request<null>(`${church}/texts/${topic}`, {
    method: "PUT",
    body: { text, version },
  })

export const setOfficeHours = (hours: OfficeHour[]) =>
  request<null>(`${church}/office-hours`, { method: "PUT", body: { hours } })

/** Without a name it is a new one. */
export const saveClosure = ({ id, ...dates }: ClosureDates & { id?: string }) =>
  request<unknown>(`${church}/closures${id ? `/${id}` : ""}`, {
    method: id ? "PUT" : "POST",
    body: dates,
  })

export const removeClosure = (id: string) =>
  request<null>(`${church}/closures/${id}`, { method: "DELETE" })
