import { createContext } from "react"
import type { Account } from "@/features/auth/api/session"

export type AuthContextValue = {
  status: "loading" | "anonymous" | "authenticated" | "error"
  account: Account | null
  error: Error | null
  retry: () => void
  signIn: () => void
  confirmIdentity: () => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
