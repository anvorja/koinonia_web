import {
  Bell,
  Boxes,
  CalendarClock,
  CarFront,
  Gift,
  GraduationCap,
  HandHeart,
  HandHelping,
  HeartHandshake,
  House,
  IdCard,
  MapPinned,
  MessageCircleQuestionMark,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Store,
  Trash2,
  UserCheck,
  UserRoundPlus,
  UsersRound,
} from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import type { Notice } from "@/features/notices/api/notices"
import { useReadInbox } from "@/features/notices/hooks/useNotices"
import { formatDay, formatTime } from "@/lib/dates"
import { queryKeys } from "@/lib/queries"
import { cn } from "@/lib/utils"

const places: Record<string, { to: string; Icon: LucideIcon }> = {
  ACCOUNT_VERIFIED: { to: "/inicio", Icon: UserCheck },
  ACCOUNT_ANSWERED: { to: "/verificacion", Icon: UserCheck },
  ERASURE_WAITING: { to: "/administracion/borrados", Icon: Trash2 },
  AUTHENTICATOR_REMOVED: { to: "/perfil", Icon: ShieldAlert },
  DATA_CHANGED: { to: "/perfil/datos", Icon: IdCard },
  DATA_ANSWERED: { to: "/perfil/datos", Icon: IdCard },
  VERIFICATION_WAITING: {
    to: "/administracion/verificaciones",
    Icon: UserCheck,
  },
  URGENT_REPORT: { to: "/administracion/denuncias", Icon: ShieldAlert },
  CONTACT_ASKED: { to: "/comunidad/contactos", Icon: HandHelping },
  CONTACT_ANSWERED: { to: "/comunidad/contactos", Icon: HandHelping },
  FAMILY_ASKED: { to: "/perfil/familia", Icon: House },
  HOME_INVITED: { to: "/perfil/familia", Icon: House },
  PRAYER_WAITING: { to: "/administracion/oracion", Icon: HandHeart },
  PRAYER_ANSWERED: { to: "/oracion/mias", Icon: HandHeart },
  PRAYER_REMINDER: { to: "/oracion", Icon: HandHeart },
  GROUP_WAITING: { to: "/administracion/propuestas", Icon: UsersRound },
  GROUP_HOST_ASKED: { to: "/grupos/mios", Icon: UsersRound },
  GROUP_JOIN_ASKED: { to: "/grupos/mios", Icon: UsersRound },
  GROUP_CHANGED: { to: "/grupos/mios", Icon: UsersRound },
  GROUP_NEAR: { to: "/grupos", Icon: UsersRound },
  HOME_CALL: { to: "/grupos/mi-casa", Icon: House },
  HOME_OFFER_WAITING: { to: "/administracion/casas", Icon: House },
  HOME_OFFER_ANSWERED: { to: "/grupos/mi-casa", Icon: House },
  SERVICE_OFFERED: { to: "/administracion/voluntariado", Icon: HandHelping },
  SERVICE_LEFT: { to: "/administracion/voluntariado", Icon: HandHelping },
  SERVICE_CHANGED: { to: "/voluntariado", Icon: HandHelping },
  CLEARANCE_WAITING: {
    to: "/administracion/autorizaciones",
    Icon: ShieldCheck,
  },
  WELCOME_WAITING: { to: "/administracion/nuevos", Icon: UserRoundPlus },
  WELCOME_FOLLOW_UP: { to: "/administracion/nuevos", Icon: UserRoundPlus },
  WELCOME_WITHDRAWN: { to: "/administracion/nuevos", Icon: UserRoundPlus },
  WELCOME_CHANGED: { to: "/acompanamiento", Icon: UserRoundPlus },
  CARE_WAITING: { to: "/administracion/acompanamiento", Icon: HeartHandshake },
  CARE_INCIDENT: { to: "/administracion/acompanamiento", Icon: ShieldAlert },
  CARE_VISIT: { to: "/perfil/acompanamiento", Icon: HeartHandshake },
  CARE_CHANGED: { to: "/perfil/acompanamiento", Icon: HeartHandshake },
  EMERGENCY: { to: "/emergencias", Icon: Siren },
  EMERGENCY_HELP: { to: "/emergencias", Icon: Siren },
  EMERGENCY_TASK: { to: "/emergencias", Icon: Siren },
  EMERGENCY_CHANGED: { to: "/emergencias", Icon: Siren },
  TRIP_ASKED: { to: "/transporte", Icon: CarFront },
  TRIP_LEFT: { to: "/transporte", Icon: CarFront },
  TRIP_CHANGED: { to: "/transporte", Icon: CarFront },
  SHARING_WAITING: { to: "/administracion/donaciones", Icon: Gift },
  SHARING_CHANGED: { to: "/donaciones", Icon: Gift },
  LOAN_ASKED: { to: "/donaciones", Icon: Gift },
  MEDICINE_WAITING: { to: "/donaciones", Icon: Gift },
  STORE_WAITING: { to: "/donaciones/inventario", Icon: Boxes },
  ASSISTANT_WAITING: {
    to: "/administracion/preguntas",
    Icon: MessageCircleQuestionMark,
  },
  ASSISTANT_ANSWERED: { to: "/asistente", Icon: MessageCircleQuestionMark },
  MARKET_WAITING: { to: "/administracion/emprendimientos", Icon: Store },
  MARKET_ANSWERED: { to: "/emprendimientos", Icon: Store },
  BUSINESS_ENDING: { to: "/emprendimientos", Icon: Store },
  JOB_APPLIED: { to: "/emprendimientos", Icon: Store },
  JOB_CHANGED: { to: "/emprendimientos", Icon: Store },
  LEARNING_WAITING: { to: "/administracion/talleres", Icon: GraduationCap },
  LEARNING_ANSWERED: { to: "/talleres", Icon: GraduationCap },
  WORKSHOP_CHANGED: { to: "/talleres", Icon: GraduationCap },
  MENTORING_ASKED: { to: "/talleres", Icon: GraduationCap },
  MENTORING_CHANGED: { to: "/talleres", Icon: GraduationCap },
  EVENT_CHANGED: { to: "/agenda", Icon: CalendarClock },
  VISIT_ASSIGNED: { to: "/perfil/visitas", Icon: MapPinned },
}

export function NoticesPage() {
  const { data, error, refetch } = useReadInbox()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Avisos"
        actions={
          <Link
            to="/avisos/preferencias"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Elegir qué avisos llegan al celular
          </Link>
        }
      />
      <QueryState
        query={{ data: data?.notices, error, refetch }}
        empty="No tienes avisos. Aquí verás lo que espera tu respuesta."
      >
        {(notices) => (
          <ul className="max-w-3xl divide-y overflow-hidden panel">
            {notices.map((notice) => (
              <NoticeRow key={notice.id} notice={notice} />
            ))}
          </ul>
        )}
      </QueryState>
    </div>
  )
}

function NoticeRow({ notice }: { notice: Notice }) {
  const client = useQueryClient()
  const place = places[notice.kind]
  const Icon = place?.Icon ?? Bell
  const content = (
    <>
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground"
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">
          {notice.title}
          {!notice.read && (
            <>
              <span
                aria-hidden
                className="ml-2 inline-block size-2 rounded-full bg-highlight align-middle"
              />
              <span className="sr-only">, nuevo</span>
            </>
          )}
        </span>
        <span className="block text-muted-foreground">{notice.text}</span>
        <span className="mt-1 block text-sm text-muted-foreground">
          {formatDay(notice.createdAt)}, {formatTime(notice.createdAt)}
        </span>
      </span>
    </>
  )
  const row = "flex items-start gap-4 px-5 py-4"
  return (
    <li>
      {place ? (
        <Link
          to={place.to}
          // What it announces is newer than what this page may have kept.
          onClick={() => {
            if (place.to === "/perfil/datos")
              void client.invalidateQueries({ queryKey: queryKeys.ownData })
          }}
          className={`${row} outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset`}
        >
          {content}
        </Link>
      ) : (
        <div className={row}>{content}</div>
      )}
    </li>
  )
}
