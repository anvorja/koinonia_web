import {
  Baby,
  BadgeCheck,
  Boxes,
  CalendarPlus,
  ChartNoAxesColumn,
  Church,
  ClipboardCheck,
  FilePenLine,
  DatabaseBackup,
  History,
  Files,
  FileSpreadsheet,
  Gift,
  GraduationCap,
  HandHeart,
  HandHelping,
  HeartHandshake,
  House,
  HousePlus,
  Inbox,
  LayoutDashboard,
  Mail,
  MapPinned,
  MapPinPlus,
  Megaphone,
  MessageCircleQuestionMark,
  Network,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
  UserCheck,
  UserRoundPlus,
  UsersRound,
} from "lucide-react"
import type { Account } from "@/features/auth/api/session"
import { isTechnical } from "@/lib/people"
import type { Role } from "@/lib/roles"
import { managedKinds } from "@/lib/scopes"

export type OfficeSection = {
  to: string
  label: string
  group?: keyof typeof groups
  hint: string
  Icon: typeof Files
  /** Also owns the addresses that start with these. */
  covers?: string[]
  /** Roles that will open it, to announce it while the second factor is missing. */
  roles: Role[]
  opens: (account: Account) => boolean
}

const keepers: Role[] = ["SUPER_ADMIN", "PASTOR", "SECRETARY"]
const keepsRecords = (account: Account) => account.verifiesPeople

/** What is done together. */
const groups = {
  checks: { label: "Comprobaciones", Icon: ClipboardCheck },
  records: { label: "Fichas y datos", Icon: Files },
  care: { label: "Cuidado", Icon: HeartHandshake },
  service: { label: "Voluntariado", Icon: HandHelping },
  publishing: { label: "Publicaciones", Icon: Megaphone },
  roles: { label: "Roles y grupos", Icon: ShieldCheck },
}

/** What the people who serve in the office use, by group and in the order of their day. */
export const officeSections: OfficeSection[] = [
  {
    to: "/administracion",
    label: "Panel",
    hint: "Lo que espera respuesta",
    Icon: LayoutDashboard,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/verificaciones",
    label: "Verificaciones",
    group: "checks",
    hint: "Confirmar a quien se registró",
    Icon: UserCheck,
    covers: ["/administracion/verificaciones/"],
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/talentos",
    label: "Profesiones por comprobar",
    group: "checks",
    hint: "Revisar el documento de quien lo pide",
    Icon: BadgeCheck,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/menores",
    label: "Representantes de menores",
    group: "checks",
    hint: "Ver el documento y confirmar",
    Icon: Baby,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/fichas",
    label: "Fichas",
    group: "records",
    hint: "Buscar, registrar y dar acceso",
    Icon: Files,
    covers: ["/administracion/fichas/", "/administracion/personas/"],
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/importar",
    label: "Importar desde Excel",
    group: "records",
    hint: "Registrar a muchas personas",
    Icon: FileSpreadsheet,
    covers: ["/administracion/importar/"],
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/invitaciones",
    label: "Invitaciones",
    group: "records",
    hint: "Códigos para verificar cuentas",
    Icon: Mail,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/solicitudes",
    label: "Solicitudes sobre datos",
    group: "records",
    hint: "Correcciones y borrados",
    Icon: Inbox,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/respaldo",
    label: "Respaldo",
    group: "records",
    hint: "Descargar una copia cifrada de los datos",
    Icon: DatabaseBackup,
    roles: ["SUPER_ADMIN"],
    opens: isTechnical,
  },
  {
    to: "/administracion/historial-de-respaldos",
    label: "Historial de respaldos",
    group: "records",
    hint: "Quién copió los datos y desde dónde",
    Icon: History,
    roles: ["SUPER_ADMIN"],
    opens: isTechnical,
  },
  {
    to: "/administracion/cifras",
    label: "Cifras",
    group: "records",
    hint: "La comunidad en números",
    Icon: ChartNoAxesColumn,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/nuevos",
    label: "Personas nuevas",
    group: "care",
    hint: "Acompañar a quien nos visita",
    Icon: UserRoundPlus,
    roles: ["SUPER_ADMIN", "PASTOR", "SECRETARY", "WELCOME_TEAM"],
    opens: ({ welcomesPeople }) => welcomesPeople,
  },
  {
    to: "/administracion/denuncias",
    label: "Denuncias",
    group: "care",
    hint: "Lo que preocupa a la comunidad",
    Icon: ShieldAlert,
    covers: ["/administracion/denuncias/"],
    roles: ["SUPER_ADMIN", "PASTOR", "CARE_TEAM"],
    opens: ({ attendsReports }) => attendsReports,
  },
  {
    to: "/administracion/oracion",
    label: "Peticiones de oración",
    group: "care",
    hint: "Leerlas antes de publicarlas",
    Icon: HandHeart,
    roles: ["SUPER_ADMIN", "PASTOR"],
    opens: ({ reviewsPrayers }) => reviewsPrayers,
  },
  {
    to: "/administracion/visitas",
    label: "Visitas",
    group: "care",
    hint: "Elegir quién va a cada casa",
    Icon: HeartHandshake,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/acompanamiento",
    label: "Acompañamiento en casa",
    group: "care",
    hint: "Quien necesita ayuda en su casa",
    Icon: HousePlus,
    roles: ["PASTOR", "CARE_TEAM"],
    opens: ({ caresAtHome }) => caresAtHome,
  },
  {
    to: "/administracion/emprendimientos",
    label: "Emprendimientos y empleos",
    group: "care",
    hint: "Revisar los anuncios de la comunidad",
    Icon: Store,
    roles: ["PASTOR", "SECRETARY"],
    opens: ({ attendsNeeds }) => attendsNeeds,
  },
  {
    to: "/administracion/preguntas",
    label: "Preguntas",
    group: "care",
    hint: "Responder lo que el asistente no supo",
    Icon: MessageCircleQuestionMark,
    roles: ["PASTOR", "SECRETARY"],
    opens: ({ attendsNeeds }) => attendsNeeds,
  },
  {
    to: "/administracion/talleres",
    label: "Talleres y mentorías",
    group: "care",
    hint: "Revisar lo que las personas quieren enseñar",
    Icon: GraduationCap,
    roles: ["PASTOR", "SECRETARY"],
    opens: ({ attendsNeeds }) => attendsNeeds,
  },
  {
    to: "/administracion/donaciones",
    label: "Donaciones y préstamos",
    group: "care",
    hint: "Leer lo que ofrecen y ayudar a quien pide",
    Icon: Gift,
    roles: ["PASTOR", "SECRETARY"],
    opens: ({ attendsNeeds }) => attendsNeeds,
  },
  {
    to: "/administracion/inventario",
    label: "Inventario de donaciones",
    group: "care",
    hint: "Lo que llega, lo que hay y lo que sale",
    Icon: Boxes,
    roles: ["PASTOR", "SECRETARY"],
    opens: ({ attendsNeeds }) => attendsNeeds,
  },
  {
    to: "/administracion/voluntariado",
    label: "Pedir voluntarios",
    group: "service",
    hint: "Decir qué hace falta y aceptar personas",
    Icon: HandHelping,
    covers: ["/administracion/voluntariado/"],
    roles: ["SUPER_ADMIN", "PASTOR", "MINISTRY_LEADER"],
    opens: ({ organizesService }) => organizesService,
  },
  {
    to: "/administracion/autorizaciones",
    label: "Tareas delicadas",
    group: "service",
    hint: "Autorizar a quien sirve con niños o dinero",
    Icon: ShieldCheck,
    roles: ["SUPER_ADMIN", "PASTOR"],
    opens: ({ clearsVolunteers }) => clearsVolunteers,
  },
  {
    to: "/administracion/agenda",
    label: "Editar la agenda",
    group: "publishing",
    hint: "Publicar y cancelar encuentros",
    Icon: CalendarPlus,
    covers: ["/administracion/agenda/"],
    roles: keepers,
    opens: ({ editsAgenda }) => editsAgenda,
  },
  {
    to: "/administracion/iglesia",
    label: "Datos de la iglesia",
    group: "publishing",
    hint: "Horario de la secretaría, historia y ministerios",
    Icon: Church,
    roles: ["SUPER_ADMIN", "SECRETARY", "CHURCH_ADMIN"],
    opens: ({ editsChurch }) => editsChurch,
  },
  {
    to: "/administracion/primeros-pasos",
    label: "Editar Primeros Pasos",
    group: "publishing",
    hint: "Escribir y aprobar los textos",
    Icon: FilePenLine,
    covers: ["/administracion/primeros-pasos/"],
    roles: [...keepers, "WELCOME_TEAM"],
    opens: ({ writesWelcome }) => writesWelcome,
  },
  {
    to: "/administracion/asistente",
    label: "Manejar el asistente",
    group: "publishing",
    hint: "Quién responde y cuánto cuesta",
    Icon: MessageCircleQuestionMark,
    covers: ["/administracion/asistente/"],
    roles: ["SUPER_ADMIN"],
    opens: isTechnical,
  },
  {
    to: "/administracion/roles",
    label: "Personas y roles",
    group: "roles",
    hint: "Quién sirve y en qué",
    Icon: ShieldCheck,
    roles: [...keepers, "CHURCH_ADMIN", "TECHNICAL_ADMIN"],
    opens: ({ grantableRoles }) => grantableRoles.length > 0,
  },
  {
    to: "/administracion/borrados",
    label: "Datos por borrar",
    group: "roles",
    hint: "Lo que cumplió su plazo, para confirmar",
    Icon: Trash2,
    roles: ["SUPER_ADMIN"],
    opens: isTechnical,
  },
  {
    to: "/administracion/grupos",
    label: "Grupos, ministerios y sectores",
    group: "roles",
    hint: "Crearlos y ver quién los lidera",
    Icon: Network,
    roles: [...keepers, "CHURCH_ADMIN"],
    opens: ({ grantableRoles }) => managedKinds(grantableRoles).length > 0,
  },
  {
    to: "/administracion/propuestas",
    label: "Propuestas de grupos",
    group: "roles",
    hint: "Decidir qué grupos son de la iglesia",
    Icon: UsersRound,
    roles: ["SUPER_ADMIN", "PASTOR"],
    opens: ({ approvesGroups }) => approvesGroups,
  },
  {
    to: "/administracion/casas",
    label: "Casas ofrecidas",
    group: "roles",
    hint: "Hogares para reuniones, por aprobar",
    Icon: House,
    roles: ["SUPER_ADMIN", "PASTOR"],
    opens: ({ approvesGroups }) => approvesGroups,
  },
  {
    to: "/administracion/planificar",
    label: "Planificar grupos",
    group: "roles",
    hint: "Dónde reunirse con las casas ofrecidas",
    Icon: MapPinPlus,
    roles: ["SUPER_ADMIN", "PASTOR"],
    opens: ({ approvesGroups }) => approvesGroups,
  },
  {
    to: "/administracion/comunas",
    label: "Comunidad por comunas",
    group: "roles",
    hint: "En qué partes de Cali vive la comunidad",
    Icon: ChartNoAxesColumn,
    roles: ["SUPER_ADMIN", "CHURCH_ADMIN"],
    opens: ({ seesDistribution }) => seesDistribution,
  },
  {
    to: "/administracion/cobertura",
    label: "Dónde faltan grupos",
    group: "roles",
    hint: "Cuántas personas esperan en cada barrio",
    Icon: MapPinned,
    covers: ["/administracion/cobertura/"],
    roles: ["SUPER_ADMIN", "PASTOR", "TERRITORIAL_COORDINATOR"],
    opens: ({ seesCoverage }) => seesCoverage,
  },
]

/** So few fit without groups, and one click less is better. */
const FEW = 5

export type OfficeGroup = {
  label: string
  Icon: typeof Files
  sections: OfficeSection[]
}

/** What the side menu folds together, of the office or not. */
export type FoldedGroup = Pick<OfficeGroup, "label" | "Icon"> & {
  sections: Pick<OfficeSection, "to" | "label" | "covers">[]
}

/** A group of one is only a section. */
export function inGroups(
  sections: OfficeSection[]
): (OfficeSection | OfficeGroup)[] {
  if (sections.length <= FEW) return sections
  return [...new Set(sections.map(({ group }) => group))].flatMap<
    OfficeSection | OfficeGroup
  >((group) => {
    const own = sections.filter((section) => section.group === group)
    return group && own.length > 1 ? [{ ...groups[group], sections: own }] : own
  })
}

export const isCurrent = (
  { to, covers = [] }: Pick<OfficeSection, "to" | "covers">,
  pathname: string
) => pathname === to || covers.some((start) => pathname.startsWith(start))
