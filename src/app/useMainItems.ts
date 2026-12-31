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
    ...(account?.communityAccess || isTechnical(account)
      ? [{ to: "/comunidad/talentos", label: "Talentos", Icon: HandHelping }]
      : []),
    { to: "/perfil", label: "Perfil", Icon: UserRound },
  ]
}

type Place = {
  to: string
  label: string
  Icon: typeof House
  /** What someone finds there. */
  hint: string
  /** Also owns the addresses that start with these. */
  covers?: string[]
}

/** What is used every day, or in a hurry, is never inside a group. */
const daily: Place[] = [
  {
    to: "/oracion",
    label: "Oración",
    Icon: HandHeart,
    hint: "Pide oración y elige quién la lee",
    covers: ["/oracion/"],
  },
  {
    to: "/emergencias",
    label: "Emergencias",
    Icon: Siren,
    hint: "Di si estás bien, pide ayuda u ofrécela",
    covers: ["/emergencias/"],
  },
  {
    to: "/asistente",
    label: "Asistente",
    Icon: MessageCircleQuestionMark,
    hint: "Pregunta cómo usar Koinonía o a qué hora hay culto",
  },
]

const grouped: { label: string; Icon: typeof House; sections: Place[] }[] = [
  {
    label: "Comunidad",
    Icon: UsersRound,
    sections: [
      {
        to: "/comunidad/talentos",
        label: "Talentos",
        Icon: HandHelping,
        hint: "Encuentra a quien sabe hacer lo que necesitas",
        covers: ["/comunidad/personas/", "/comunidad/contactos"],
      },
      {
        to: "/grupos",
        label: "Grupos en hogares",
        Icon: House,
        hint: "Lee la Biblia y ora en una casa de tu barrio",
        covers: ["/grupos/"],
      },
      {
        to: "/comunidad/cerca",
        label: "Cerca de Ti",
        Icon: MapPinned,
        hint: "Quién de la comunidad vive en tu cuadra o en tu barrio",
      },
    ],
  },
  {
    label: "Servir y compartir",
    Icon: HeartHandshake,
    sections: [
      {
        to: "/voluntariado",
        label: "Voluntariado",
        Icon: HeartHandshake,
        hint: "Lo que hace falta en los ministerios",
      },
      {
        to: "/transporte",
        label: "Transporte",
        Icon: CarFront,
        hint: "Pide un cupo para ir a un encuentro",
        covers: ["/transporte/"],
      },
      {
        to: "/donaciones",
        label: "Donaciones y préstamos",
        Icon: Gift,
        hint: "Da lo que no usas y pide lo que te hace falta",
        covers: ["/donaciones/"],
      },
    ],
  },
  {
    label: "Aprender y trabajar",
    Icon: GraduationCap,
    sections: [
      {
        to: "/talleres",
        label: "Talleres y mentorías",
        Icon: GraduationCap,
        hint: "Aprende o enseña lo que sabes, gratis",
      },
      {
        to: "/emprendimientos",
        label: "Emprendimientos y empleos",
        Icon: Store,
        hint: "Lo que hace la comunidad y los empleos que conoce",
      },
    ],
  },
  {
    label: "Recursos",
    Icon: BookOpenText,
    sections: [
      {
        to: "/primeros-pasos",
        label: "Primeros Pasos",
        Icon: Footprints,
        hint: "Conoce la iglesia y lo que creemos",
      },
      {
        to: "/himnario",
        label: "Himnario",
        Icon: BookOpenText,
        hint: "Los himnos de los domingos, por número o título",
        covers: ["/himnario/"],
      },
    ],
  },
]

/** Without an account these are the only ones that open. */
const open = ["/primeros-pasos"]
const known = [...open, "/oracion", "/asistente", "/himnario"]

/**
 * A large screen has room for what a phone reaches from the home page: what is
 * used every day, and the rest by what someone comes to do.
 */
export function useSideItems() {
  const { account } = useAuth()
  // Who runs the platform sees every section, to correct it.
  const everything = account?.communityAccess === true || isTechnical(account)
  const allowed = ({ to }: Place) =>
    everything || (account ? known : open).includes(to)
  const main = useMainItems().filter(({ to }) =>
    ["/", "/inicio", "/agenda"].includes(to)
  )
  return {
    daily: [
      ...main.map((each): Place => ({ ...each, hint: "" })),
      ...daily.filter(allowed),
    ],
    groups: grouped
      .map((group) => ({ ...group, sections: group.sections.filter(allowed) }))
      .filter(({ sections }) => sections.length > 0),
  }
}
