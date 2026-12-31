import { Navigate, Outlet, useLocation } from "react-router"
import { TechnicalNotice } from "@/app/TechnicalNotice"
import { AccountError } from "@/features/profile/components/AccountError"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

/** What a technical account may open, with everything below it. */
const technicalPlaces =
  /^\/((inicio|himnario|avisos|asistente|administracion|segundo-factor|comunidad\/(cerca|talentos|personas)|perfil\/(manual|seguridad|privacidad))(\/|$)|(oracion|grupos|voluntariado|talleres|emprendimientos|transporte|donaciones|emergencias)$)/

/** Only a convenience for navigation: the backend decides every permission. */
export function RequireAuth() {
  const { status, account, error, retry } = useAuth()
  const { pathname } = useLocation()
  if (status === "authenticated")
    return isTechnical(account) && !technicalPlaces.test(pathname) ? (
      <TechnicalNotice />
    ) : (
      <Outlet />
    )
  if (status === "anonymous") return <Navigate to="/ingresar" replace />
  if (status === "error" && error) {
    return <AccountError error={error} onRetry={retry} />
  }
  return <p role="status">Cargando…</p>
}
