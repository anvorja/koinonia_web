import { request } from "@/lib/api"

export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED"

export type EventDraft = {
  title: string
  description: string | null
  place: string | null
  /** Hour of the church, without zone. */
  startsAt: string | null
  endsAt: string | null
  audience: "PUBLIC" | "COMMUNITY"
}

export type ManagedEvent = EventDraft & {
  id: string
  startsAt: string
  endsAt: string
  status: EventStatus
  version: number
}

const events = "/api/v1/admin/events"

export const fetchManagedEvents = () => request<ManagedEvent[]>(events)

export const createEvents = (
  body: EventDraft & { weeks: number; publish: boolean }
) => request<ManagedEvent[]>(events, { method: "POST", body })

type Target = Pick<ManagedEvent, "id" | "version">

export const publishEvent = ({ id, version }: Target) =>
  request<null>(`${events}/${id}/publication`, {
    method: "POST",
    body: { version },
  })

export const cancelEvent = ({ id, version }: Target) =>
  request<null>(`${events}/${id}/cancellation`, {
    method: "POST",
    body: { version },
  })

export const deleteEvent = ({ id, version }: Target) =>
  request<null>(`${events}/${id}?version=${version}`, { method: "DELETE" })

export async function saveEvent({
  target: { id, version },
  draft,
  publish,
}: {
  target: Target
  draft: EventDraft
  publish: boolean
}) {
  await request<null>(`${events}/${id}`, {
    method: "PUT",
    body: { ...draft, version },
  })
  // Saving made the next version.
  if (publish) await publishEvent({ id, version: version + 1 })
}
