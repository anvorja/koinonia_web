import type { MouseEvent } from "react"
import { matchPath, useLocation, useNavigate } from "react-router"
import { useAuth } from "@/hooks/useAuth"

/** The page that holds each inner page. The first one that matches wins. */
const parents: [path: string, parent: string][] = [
  ["/ingresar", "/"],
  ["/invitacion", "/"],
  ["/privacidad", "/perfil"],
  ["/perfil/seguridad/denunciar", "/perfil/seguridad"],
  ["/perfil/:page", "/perfil"],
  ["/comunidad/contactos", "/comunidad/talentos"],
  ["/comunidad/cerca", "/inicio"],
  ["/avisos/preferencias", "/avisos"],
  ["/oracion/mias", "/oracion"],
  ["/oracion", "/inicio"],
  ["/grupos/:id/personas", "/grupos/mios"],
  ["/grupos/:id/reuniones", "/grupos/mios"],
  ["/grupos/mios", "/grupos"],
  ["/grupos", "/inicio"],
  ["/voluntariado", "/inicio"],
  ["/talleres", "/inicio"],
  ["/emprendimientos", "/inicio"],
  ["/asistente", "/inicio"],
  ["/transporte", "/inicio"],
  ["/donaciones", "/inicio"],
  ["/emergencias", "/inicio"],
  ["/emergencias/:id", "/emergencias"],
  ["/donaciones/inventario", "/donaciones"],
  ["/donaciones/inventario/:id", "/donaciones/inventario"],
  ["/se-necesita", "/"],
  ["/transporte/:id", "/transporte"],
  ["/acompanamiento", "/inicio"],
  ["/comunidad/personas/:id", "/comunidad/talentos"],
  ["/responsabilidades/:id", "/inicio"],
  ["/segundo-factor", "/inicio"],
  ["/verificacion", "/inicio"],
  ["/administracion/personas/:id", "/administracion/roles"],
  ["/administracion", "/perfil"],
  ["/administracion/:section", "/administracion"],
  [
    "/administracion/asistente/pruebas/:id",
    "/administracion/asistente/pruebas",
  ],
  ["/administracion/:section/:item", "/administracion/:section"],
  ["/administracion/agenda/:id/inscritos", "/administracion/agenda"],
]

/** Whether this tab has an earlier page of ours. The router counts them. */
function cameFromHere() {
  const state = window.history.state as { idx?: number } | null
  return (state?.idx ?? 0) > 0
}

/** Null on the pages that the navigation already shows. */
export function useWayBack() {
  const { pathname } = useLocation()
  const { status } = useAuth()
  const navigate = useNavigate()
  const found = parents.find(([path]) => matchPath(path, pathname))
  if (!found) return null
  const section = pathname.split("/")[2] ?? ""
  const parent = found[1].replace(":section", section)
  return {
    // Whoever has not signed in has nothing in the profile.
    to: parent === "/perfil" && status !== "authenticated" ? "/" : parent,
    /** On large screens the side bar lists these pages. */
    inSideBar:
      /^\/(administracion(\/[^/]+)?|comunidad\/cerca|oracion|grupos|voluntariado|talleres|emprendimientos|transporte|donaciones|emergencias|asistente)$/.test(
        pathname
      ),
    onClick: (event: MouseEvent) => {
      const plain = !(event.metaKey || event.ctrlKey || event.shiftKey)
      if (!plain || !cameFromHere()) return
      event.preventDefault()
      void navigate(-1)
    },
  }
}
