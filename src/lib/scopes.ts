import type { Role } from "@/lib/roles"

/** Parts of the church that someone may lead, in the order they are shown. */
export const scopeKinds = {
  GROUP: { one: "Grupo", many: "Grupos", leader: "GROUP_LEADER" },
  MINISTRY: {
    one: "Ministerio",
    many: "Ministerios",
    leader: "MINISTRY_LEADER",
  },
  SECTOR: {
    one: "Sector",
    many: "Sectores",
    leader: "TERRITORIAL_COORDINATOR",
  },
} as const satisfies Record<string, { one: string; many: string; leader: Role }>

export type ScopeKind = keyof typeof scopeKinds

export const allKinds = Object.keys(scopeKinds) as ScopeKind[]

/** Kind of the scopes that a role leads, or undefined if it is for the whole church. */
export const kindLedBy = (role: Role) =>
  allKinds.find((kind) => scopeKinds[kind].leader === role)

/** Whoever chooses the leaders of a kind also manages it. */
export const managedKinds = (grantable: Role[]) =>
  allKinds.filter((kind) => grantable.includes(scopeKinds[kind].leader))
