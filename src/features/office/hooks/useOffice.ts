import { officeSections } from "@/features/office/sections"
import { useAuth } from "@/hooks/useAuth"

/**
 * Sections for the roles of this person. Without the second factor they are
 * locked but still visible: hidden, nobody would know what they are missing.
 */
export function useOffice() {
  const { account } = useAuth()
  if (!account) return { locked: false, sections: [] }
  const locked = account.secondFactorNeeded
  return {
    locked,
    sections: officeSections.filter(({ roles, opens }) =>
      locked
        ? roles.some((role) => account.roles.includes(role))
        : opens(account)
    ),
  }
}
