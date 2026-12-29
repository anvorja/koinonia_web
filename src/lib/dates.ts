// The church agenda is always shown in the church's own time.
const zone = { timeZone: "America/Bogota" } as const

const dayKey = new Intl.DateTimeFormat("en-CA", zone)
const longDay = new Intl.DateTimeFormat("es-CO", {
  ...zone,
  weekday: "long",
  day: "numeric",
  month: "long",
})
const hour = new Intl.DateTimeFormat("es-CO", {
  ...zone,
  hour: "numeric",
  minute: "2-digit",
})

const plainDate = new Intl.DateTimeFormat("es-CO", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
})

/** Today in the church's time, as YYYY-MM-DD. */
export const today = () => dayKey.format(new Date())

/** The day of the church so many days from now, as YYYY-MM-DD. */
export const dayAhead = (days: number) =>
  dayKey.format(new Date(Date.now() + days * 86_400_000))

/** The day of an instant in the church's time, as YYYY-MM-DD. */
export const dayOf = (iso: string) => dayKey.format(new Date(iso))

/** A calendar day without hour (YYYY-MM-DD), so no time zone can move it. */
export const formatDate = (day: string) =>
  plainDate.format(new Date(`${day}T00:00:00Z`))

/** An hour of the church written without zone, as an instant. Colombia has no summer time. */
export const churchTime = (local: string) => `${local}-05:00`

/** The hour of an instant in the church's time, as HH:mm. */
export const hourOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    ...zone,
    hour: "2-digit",
    minute: "2-digit",
  })

export const formatTime = (iso: string) => hour.format(new Date(iso))

export function formatDay(iso: string, now = new Date()) {
  const date = new Date(iso)
  const key = dayKey.format(date)
  if (key === dayKey.format(now)) return "Hoy"
  if (key === dayKey.format(new Date(now.getTime() + 86_400_000))) {
    return "Mañana"
  }
  const text = longDay.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function groupByDay<T extends { startsAt: string }>(items: T[]) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = dayKey.format(new Date(item.startsAt))
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return [...groups.values()]
}
