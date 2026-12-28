import {
  CalendarDays,
  Footprints,
  HandHeart,
  HandHelping,
  House,
  LockKeyhole,
  MapPinned,
  UserRound,
  UsersRound,
} from "lucide-react"
import type { ReactNode } from "react"
import { Link, NavLink, useLocation } from "react-router"
import { NoticeBell } from "@/features/notices/components/NoticeBell"
import { useOffice } from "@/features/office/hooks/useOffice"
import { useOfficeWork } from "@/features/office/hooks/useOfficeWork"
import { useAuth } from "@/hooks/useAuth"
import { initials, roleNames } from "@/lib/people"

function useMainItems() {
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

/** Phones and tablets: a few places within reach of the thumb. */
export function CompactNavigation() {
  return (
    <>
      <Brand className="px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))]" />
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-10 border-t bg-card pb-[env(safe-area-inset-bottom,0px)]"
      >
        <ul className="mx-auto flex max-w-xl">
          {useMainItems().map(({ to, label, Icon }) => (
            <li key={to} className="min-w-0 flex-1">
              <NavLink
                to={to}
                end
                className="flex min-h-19 flex-col items-center gap-1 px-1 pt-2.5 pb-1.5 text-center text-sm leading-tight font-medium text-muted-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=page]:font-bold aria-[current=page]:text-secondary-foreground"
              >
                <Icon aria-hidden className="size-6" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

/** Large screens: every section at hand, and who is signed in. */
export function DesktopNavigation() {
  const { locked, sections } = useOffice()
  const work = useOfficeWork()
  const { pathname } = useLocation()
  // The profile is the person at the foot of the bar.
  const { account } = useAuth()
  const main = useMainItems().filter(({ to }) => to !== "/perfil")
  // A phone has no room for more places: there, the home page leads to them.
  if (account) main.push({ to: "/oracion", label: "Oración", Icon: HandHeart })
  if (account?.communityAccess) {
    main.push(
      { to: "/grupos", label: "Grupos en hogares", Icon: UsersRound },
      { to: "/comunidad/cerca", label: "Cerca de Ti", Icon: MapPinned }
    )
  }
  return (
    <div className="sticky top-0 flex h-dvh flex-col border-r bg-card">
      <Brand className="px-6 pt-7 pb-5" />
      {/* `relative` keeps the hidden texts of the list inside it: otherwise they make the whole page longer. */}
      <nav
        aria-label="Principal"
        className="relative flex-1 overflow-y-auto px-3 pb-4"
      >
        <ul className="space-y-0.5">
          {main.map(({ to, label, Icon }) => (
            <li key={to}>
              <SideLink to={to} current={pathname === to}>
                <Icon aria-hidden className="size-5 shrink-0" />
                {label}
              </SideLink>
            </li>
          ))}
        </ul>
        {sections.length > 0 && (
          <section aria-labelledby="oficina" className="mt-6">
            <h2 id="oficina" className="px-3 pb-2 font-semibold">
              Administración
            </h2>
            <ul className="space-y-0.5">
              {sections.map(({ to, label, Icon, covers = [] }) => (
                <li key={to}>
                  <SideLink
                    to={to}
                    current={
                      pathname === to ||
                      covers.some((start) => pathname.startsWith(start))
                    }
                  >
                    <Icon aria-hidden className="size-5 shrink-0" />
                    <span className="flex-1 leading-tight">{label}</span>
                    {locked && (
                      <>
                        <LockKeyhole aria-hidden className="size-4 shrink-0" />
                        <span className="sr-only">
                          , falta confirmar tu identidad
                        </span>
                      </>
                    )}
                    <Waiting count={work[to] ?? 0} />
                  </SideLink>
                </li>
              ))}
            </ul>
          </section>
        )}
      </nav>
      <Person current={pathname.startsWith("/perfil")} />
    </div>
  )
}

function Brand({ className }: { className: string }) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <Link to="/" className="flex items-center gap-3 text-xl font-bold">
        <img src="/favicon.svg" alt="" className="size-9" />
        Koinonía
      </Link>
      <NoticeBell />
    </div>
  )
}

function SideLink({
  to,
  current,
  children,
}: {
  to: string
  current: boolean
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      aria-current={current ? "page" : undefined}
      className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 font-medium text-muted-foreground outline-none select-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-secondary-foreground"
    >
      {children}
    </Link>
  )
}

function Waiting({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span className="min-w-7 rounded-full bg-highlight px-2 text-center text-sm leading-7 font-bold text-highlight-foreground tabular-nums">
      <span aria-hidden>{count}</span>
      <span className="sr-only">, {count} por atender</span>
    </span>
  )
}

function Person({ current }: { current: boolean }) {
  const { account, email, status } = useAuth()
  return (
    <div className="border-t p-3">
      <Link
        to="/perfil"
        aria-current={current ? "page" : undefined}
        className="flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-secondary"
      >
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground"
        >
          {account?.displayName ? (
            initials(account.displayName)
          ) : (
            <UserRound className="size-5" />
          )}
        </span>
        <span className="min-w-0 leading-snug">
          <span className="block truncate font-semibold">
            {account?.displayName ??
              (status === "anonymous" ? "Sin ingresar" : "Tu perfil")}
          </span>
          <span className="block text-sm text-muted-foreground">
            {account ? roleNames(account) : "Perfil y apariencia"}
          </span>
          {email && (
            <span
              title={email}
              className="block truncate text-sm text-muted-foreground"
            >
              {email}
            </span>
          )}
        </span>
      </Link>
    </div>
  )
}
