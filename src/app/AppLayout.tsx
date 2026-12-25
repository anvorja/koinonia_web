import { CalendarDays, Footprints, House, UserRound } from "lucide-react"
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router"
import { useAuth } from "@/hooks/useAuth"

export function AppLayout() {
  const { status } = useAuth()
  const items = [
    {
      to: status === "authenticated" ? "/inicio" : "/",
      label: "Inicio",
      Icon: House,
    },
    { to: "/primeros-pasos", label: "Primeros Pasos", Icon: Footprints },
    { to: "/agenda", label: "Agenda", Icon: CalendarDays },
    { to: "/perfil", label: "Perfil", Icon: UserRound },
  ]
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <a
        href="#contenido"
        className="sr-only z-20 rounded-full bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Ir al contenido
      </a>
      <div className="z-10 md:sticky md:top-0 md:h-dvh md:border-r md:px-4 md:py-8">
        <Link
          to="/"
          className="flex items-center gap-3 px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))] text-xl font-bold md:px-3 md:pt-0"
        >
          <img src="/favicon.svg" alt="" className="size-9" />
          Koinonía
        </Link>
        <nav
          aria-label="Principal"
          className="fixed inset-x-0 bottom-0 border-t bg-card pb-[env(safe-area-inset-bottom,0px)] md:static md:mt-8 md:border-0 md:bg-transparent"
        >
          <ul className="grid grid-cols-4 md:block md:space-y-1">
            {items.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className="flex min-h-19 flex-col items-center gap-1 px-1 pt-2.5 pb-1.5 text-center text-sm leading-tight font-medium text-muted-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=page]:font-bold aria-[current=page]:text-secondary-foreground md:min-h-12 md:flex-row md:gap-3 md:rounded-xl md:px-3 md:py-0 md:text-base md:hover:bg-muted md:aria-[current=page]:bg-secondary"
                >
                  <Icon aria-hidden className="size-6 md:size-5" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto w-full max-w-4xl px-5 pt-8 pb-32 outline-none md:px-12 md:py-14"
      >
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
