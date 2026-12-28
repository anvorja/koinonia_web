import type { ManagedEvent } from "@/features/publishing/api/events"
import { churchTime } from "@/lib/dates"

/** A draft may keep an old date: it still has to be changed or deleted. */
export const hasEnded = ({ status, endsAt }: ManagedEvent) =>
  status !== "DRAFT" && Date.parse(churchTime(endsAt)) <= Date.now()

export const hasStarted = ({ startsAt }: ManagedEvent) =>
  Date.parse(churchTime(startsAt)) <= Date.now()

export function guestCount({
  signedUp,
  capacity,
}: Pick<ManagedEvent, "signedUp" | "capacity">) {
  const people = signedUp === 1 ? "1 inscrito" : `${signedUp} inscritos`
  return capacity === null ? people : `${people} de ${capacity} cupos`
}
