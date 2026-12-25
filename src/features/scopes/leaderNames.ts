import type { Scope } from "@/features/scopes/api/scopes"

const list = new Intl.ListFormat("es", { type: "conjunction" })

/** Such as «Paola y Andrés». */
export const leaderNames = ({ leaders }: Scope) =>
  list.format(
    leaders.map(({ displayName, code }) => displayName ?? `cuenta ${code}`)
  )
