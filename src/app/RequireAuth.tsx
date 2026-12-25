import { Navigate, Outlet } from "react-router"
import { ErrorNotice } from "@/components/QueryState"
import { useAuth } from "@/hooks/useAuth"

/** Only a convenience for navigation: the backend decides every permission. */
export function RequireAuth() {
  const { status, error, retry } = useAuth()
  if (status === "authenticated") return <Outlet />
  if (status === "anonymous") return <Navigate to="/ingresar" replace />
  if (status === "error" && error) {
    return <ErrorNotice error={error} onRetry={retry} />
  }
  return <p role="status">Cargando…</p>
}
