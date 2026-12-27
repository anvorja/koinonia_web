import {
  Baby,
  BadgeCheck,
  CalendarPlus,
  ChartNoAxesColumn,
  FilePenLine,
  FileSpreadsheet,
  Files,
  HandHeart,
  HeartHandshake,
  Inbox,
  LayoutDashboard,
  Mail,
  Network,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UsersRound,
} from "lucide-react"
import type { Account } from "@/features/auth/api/session"
import type { Role } from "@/lib/roles"
import { managedKinds } from "@/lib/scopes"

export type OfficeSection = {
  to: string
  label: string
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

/** What the people who serve in the office use, in the order of their day. */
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
    hint: "Confirmar a quien se registró",
    Icon: UserCheck,
    covers: ["/administracion/verificaciones/"],
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/fichas",
    label: "Fichas",
    hint: "Buscar, registrar y dar acceso",
    Icon: Files,
    covers: ["/administracion/fichas/", "/administracion/personas/"],
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/cifras",
    label: "Cifras",
    hint: "La comunidad en números",
    Icon: ChartNoAxesColumn,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/importar",
    label: "Importar desde Excel",
    hint: "Registrar a muchas personas",
    Icon: FileSpreadsheet,
    covers: ["/administracion/importar/"],
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/invitaciones",
    label: "Invitaciones",
    hint: "Códigos para verificar cuentas",
    Icon: Mail,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/solicitudes",
    label: "Solicitudes sobre datos",
    hint: "Correcciones y borrados",
    Icon: Inbox,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/talentos",
    label: "Profesiones por comprobar",
    hint: "Revisar el documento de quien lo pide",
    Icon: BadgeCheck,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/menores",
    label: "Representantes de menores",
    hint: "Ver el documento y confirmar",
    Icon: Baby,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/visitas",
    label: "Visitas",
    hint: "Elegir quién va a cada casa",
    Icon: HeartHandshake,
    roles: keepers,
    opens: keepsRecords,
  },
  {
    to: "/administracion/denuncias",
    label: "Denuncias",
    hint: "Lo que preocupa a la comunidad",
    Icon: ShieldAlert,
    covers: ["/administracion/denuncias/"],
    roles: ["SUPER_ADMIN", "PASTOR", "CARE_TEAM"],
    opens: ({ attendsReports }) => attendsReports,
  },
  {
    to: "/administracion/oracion",
    label: "Peticiones de oración",
    hint: "Leerlas antes de publicarlas",
    Icon: HandHeart,
    roles: ["SUPER_ADMIN", "PASTOR"],
    opens: ({ reviewsPrayers }) => reviewsPrayers,
  },
  {
    to: "/administracion/propuestas",
    label: "Propuestas de grupos",
    hint: "Decidir qué grupos son de la iglesia",
    Icon: UsersRound,
    roles: ["SUPER_ADMIN", "PASTOR"],
    opens: ({ approvesGroups }) => approvesGroups,
  },
  {
    to: "/administracion/agenda",
    label: "Editar la agenda",
    hint: "Publicar y cancelar encuentros",
    Icon: CalendarPlus,
    covers: ["/administracion/agenda/"],
    roles: keepers,
    opens: ({ editsAgenda }) => editsAgenda,
  },
  {
    to: "/administracion/primeros-pasos",
    label: "Editar Primeros Pasos",
    hint: "Escribir y aprobar los textos",
    Icon: FilePenLine,
    covers: ["/administracion/primeros-pasos/"],
    roles: [...keepers, "WELCOME_TEAM"],
    opens: ({ writesWelcome }) => writesWelcome,
  },
  {
    to: "/administracion/roles",
    label: "Personas y roles",
    hint: "Quién sirve y en qué",
    Icon: ShieldCheck,
    roles: [...keepers, "CHURCH_ADMIN", "TECHNICAL_ADMIN"],
    opens: ({ grantableRoles }) => grantableRoles.length > 0,
  },
  {
    to: "/administracion/grupos",
    label: "Grupos, ministerios y sectores",
    hint: "Crearlos y ver quién los lidera",
    Icon: Network,
    roles: [...keepers, "CHURCH_ADMIN"],
    opens: ({ grantableRoles }) => managedKinds(grantableRoles).length > 0,
  },
]
