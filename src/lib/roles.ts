/** Same names as the backend, in the order they are shown. */
export const roleLabels = {
  SUPER_ADMIN: "Superadministrador",
  PASTOR: "Pastor",
  SECRETARY: "Secretaría",
  CARE_TEAM: "Equipo de protección",
  WELCOME_TEAM: "Equipo de bienvenida",
  MINISTRY_LEADER: "Líder de ministerio",
  TERRITORIAL_COORDINATOR: "Coordinador territorial",
  GROUP_LEADER: "Líder de grupo",
  CHURCH_ADMIN: "Administrador de la iglesia",
  TECHNICAL_ADMIN: "Administrador técnico",
} as const

export type Role = keyof typeof roleLabels

export const roles = Object.keys(roleLabels) as Role[]

/** Each one is for one group, ministry or sector, so it may be given again. */
const scopedRoles: Role[] = [
  "MINISTRY_LEADER",
  "TERRITORIAL_COORDINATOR",
  "GROUP_LEADER",
]

/** In one line, or that there is none. */
export const roleList = (held: Role[]) =>
  held.length > 0 ? held.map((role) => roleLabels[role]).join(", ") : "Ninguno"

type Candidate = { verification: string; roles: { role: Role }[] }

/** Roles worth offering for a person. The backend checks every one again. */
export const rolesToOffer = (grantable: Role[], person: Candidate) =>
  roles.filter(
    (role) =>
      grantable.includes(role) &&
      (scopedRoles.includes(role) ||
        !person.roles.some((held) => held.role === role)) &&
      (person.verification === "VERIFIED" || role === "TECHNICAL_ADMIN")
  )
