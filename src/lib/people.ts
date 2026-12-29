import type { Account } from "@/features/auth/api/session"
import { roleLabels } from "@/lib/roles"

/** Up to two letters, from the first name and the last one. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/)
  const chosen = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return chosen.map((word) => ([...word][0] ?? "").toUpperCase()).join("")
}

/** An account that only runs the platform: it takes no part in the community. */
export const isTechnical = (account: Account | null | undefined) =>
  account?.roles.includes("SUPER_ADMIN") === true

/** What the person is for the church, in one line. */
export function roleNames({ roles, communityAccess }: Account) {
  if (roles.length > 0) return roles.map((role) => roleLabels[role]).join(", ")
  return communityAccess ? "Cuenta verificada" : "Cuenta sin verificar"
}
