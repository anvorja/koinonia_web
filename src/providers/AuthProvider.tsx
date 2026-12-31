import { useMemo } from "react"
import type { ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { AuthContext } from "@/contexts/AuthContext"
import type { AuthContextValue } from "@/contexts/AuthContext"
import {
  fetchAccount,
  fetchSession,
  goToAuthenticatorApp,
  goToSecondFactor,
  goToSignIn,
  signOut,
} from "@/features/auth/api/session"
import { ApiError } from "@/lib/api"
import { queryKeys } from "@/lib/queries"

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useQuery({
    queryKey: queryKeys.session,
    queryFn: fetchSession,
  })
  const signedIn = session.data?.authenticated === true
  const account = useQuery({
    queryKey: queryKeys.account,
    queryFn: fetchAccount,
    enabled: signedIn,
  })

  const value = useMemo<AuthContextValue>(() => {
    const expired =
      account.error instanceof ApiError && account.error.status === 401
    const error = session.error ?? (expired ? null : account.error)
    let status: AuthContextValue["status"] = "loading"
    if (error) status = "error"
    else if (expired || session.data?.authenticated === false)
      status = "anonymous"
    else if (account.data) status = "authenticated"
    return {
      status,
      account: status === "authenticated" ? (account.data ?? null) : null,
      email: status === "authenticated" ? (session.data?.email ?? null) : null,
      error,
      retry: () => void (session.error ? session.refetch() : account.refetch()),
      signIn: goToSignIn,
      confirmIdentity: session.data?.secondFactorHere
        ? goToAuthenticatorApp
        : () => goToSecondFactor(),
      signOut,
    }
  }, [session, account])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
