import { Outlet, ScrollRestoration, useLocation } from "react-router"
import { BackLink } from "@/app/BackLink"
import { CompactNavigation } from "@/app/CompactNavigation"
import { DesktopNavigation, TopBar } from "@/app/DesktopNavigation"
import { NewVersion } from "@/app/NewVersion"
import { useIsDesktop } from "@/hooks/useIsDesktop"
import { useSideMenu } from "@/hooks/useSideMenu"

export function AppLayout() {
  const desktop = useIsDesktop()
  const { narrow, toggle } = useSideMenu()
  // The office works with tables and panels: it uses all the width.
  const office = useLocation().pathname.startsWith("/administracion")
  return (
    <div
      className={`min-h-dvh lg:grid lg:grid-rows-[auto_1fr] ${narrow ? "lg:grid-cols-[4rem_minmax(0,1fr)]" : "lg:grid-cols-[15.5rem_minmax(0,1fr)]"}`}
    >
      <a
        href="#contenido"
        className="sr-only z-20 rounded-full bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Ir al contenido
      </a>
      {desktop ? (
        <>
          <TopBar />
          <DesktopNavigation narrow={narrow} onToggle={toggle} />
        </>
      ) : (
        <CompactNavigation />
      )}
      <main
        id="contenido"
        tabIndex={-1}
        className={`mx-auto w-full max-w-3xl px-5 pt-8 pb-32 outline-none sm:px-8 lg:mx-0 lg:px-10 lg:py-9 xl:px-12 ${
          office ? "lg:max-w-[100rem]" : "lg:max-w-[84rem]"
        }`}
      >
        <NewVersion />
        <BackLink />
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
