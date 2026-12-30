import {
  CalendarDays,
  CarFront,
  Footprints,
  BookOpenText,
  Gift,
  GraduationCap,
  Store,
  HandHeart,
  HandHelping,
  HeartHandshake,
  House,
  MessageCircleQuestionMark,
  MapPinned,
  Siren,
  UserRound,
  UsersRound,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

/** The places that fit in a phone. */
export function useMainItems() {
  const { status, account } = useAuth()
  return [
    {
      to: status === "authenticated" ? "/inicio" : "/",
      label: "Inicio",
      Icon: House,
    },
    { to: "/primeros-pasos", label: "Primeros Pasos", Icon: Footprints },
    { to: "/agenda", label: "Agenda", Icon: CalendarDays },
    ...(account?.communityAccess
      ? [{ to: "/comunidad/talentos", label: "Talentos", Icon: HandHelping }]
      : []),
    { to: "/perfil", label: "Perfil", Icon: UserRound },
  ]
}

/** A large screen has room for what a phone reaches from the home page. The profile is in the menu of the account. */
export function useSideItems() {
  const { account } = useAuth()
  const items = useMainItems().filter(({ to }) => to !== "/perfil")
  if (account)
    items.push(
      { to: "/himnario", label: "Himnario", Icon: BookOpenText },
      { to: "/oracion", label: "Oración", Icon: HandHeart }
    )
  if (isTechnical(account))
    items.push({
      to: "/comunidad/cerca",
      label: "Cerca de Ti",
      Icon: MapPinned,
    })
  if (account?.communityAccess) {
    items.push(
      { to: "/grupos", label: "Grupos en hogares", Icon: UsersRound },
      { to: "/voluntariado", label: "Voluntariado", Icon: HeartHandshake },
      { to: "/talleres", label: "Talleres y mentorías", Icon: GraduationCap },
      {
        to: "/emprendimientos",
        label: "Emprendimientos y empleos",
        Icon: Store,
      },
      { to: "/transporte", label: "Transporte", Icon: CarFront },
      { to: "/donaciones", label: "Donaciones y préstamos", Icon: Gift },
      { to: "/comunidad/cerca", label: "Cerca de Ti", Icon: MapPinned },
      { to: "/emergencias", label: "Emergencias", Icon: Siren }
    )
  }
  if (account)
    items.push({
      to: "/asistente",
      label: "Asistente",
      Icon: MessageCircleQuestionMark,
    })
  return items
}
