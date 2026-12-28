import { LockKeyhole } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useEffect, useRef } from "react"
import { Link, useLocation } from "react-router"
import { useSideItems } from "@/app/useMainItems"
import { useOffice } from "@/features/office/hooks/useOffice"
import { useOfficeWork } from "@/features/office/hooks/useOfficeWork"

/** Large screens: every section at hand. Narrow, only the icons, with their name as a hint. */
export function SideList({ narrow }: { narrow: boolean }) {
  const { locked, sections } = useOffice()
  const work = useOfficeWork()
  const { pathname } = useLocation()
  const main = useSideItems()
  const list = useRef<HTMLElement>(null)
  // The list may be longer than the window: where the person is must be in sight.
  useEffect(() => {
    list.current
      ?.querySelector("[aria-current=page]")
      ?.scrollIntoView?.({ block: "nearest" })
  }, [pathname, sections.length, narrow])
  return (
    // `relative` keeps the hidden texts of the list inside it: otherwise they make the whole page longer.
    <nav
      ref={list}
      aria-label="Principal"
      className="relative flex-1 [scrollbar-width:thin] overflow-x-hidden overflow-y-auto px-2.5 pb-4"
    >
      <ul className="space-y-0.5">
        {main.map(({ to, label, Icon }) => (
          <li key={to}>
            <SideLink
              {...{ to, label, Icon, narrow }}
              current={pathname === to}
            />
          </li>
        ))}
      </ul>
      {sections.length > 0 && (
        <section aria-labelledby="oficina" className="mt-5">
          <h2
            id="oficina"
            className={
              narrow
                ? "sr-only"
                : "px-2.5 pb-1.5 text-sm font-medium text-muted-foreground"
            }
          >
            Administración
          </h2>
          {narrow && <div aria-hidden className="mx-2 mb-3 border-t" />}
          <ul className="space-y-0.5">
            {sections.map(({ to, label, Icon, covers = [] }) => (
              <li key={to}>
                <SideLink
                  {...{ to, label, Icon, narrow, locked }}
                  count={work[to]}
                  current={
                    pathname === to ||
                    covers.some((start) => pathname.startsWith(start))
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </nav>
  )
}

function SideLink({
  to,
  label,
  Icon,
  narrow,
  current,
  locked = false,
  count = 0,
}: {
  to: string
  label: string
  Icon: LucideIcon
  narrow: boolean
  current: boolean
  locked?: boolean
  count?: number
}) {
  return (
    <Link
      to={to}
      title={narrow ? label : undefined}
      aria-current={current ? "page" : undefined}
      className={`side-link ${narrow ? "justify-center" : ""}`}
    >
      <Icon aria-hidden className="size-4.5 shrink-0" />
      <span className={narrow ? "sr-only" : "min-w-0 flex-1 leading-tight"}>
        {label}
      </span>
      {locked && (
        <>
          {!narrow && <LockKeyhole aria-hidden className="size-3.5 shrink-0" />}
          <span className="sr-only">, falta confirmar tu identidad</span>
        </>
      )}
      {count > 0 && (
        <>
          <span
            aria-hidden
            className={
              narrow
                ? "absolute top-1 right-1.5 size-2 rounded-full bg-highlight"
                : "min-w-5 rounded-full bg-highlight px-1.5 text-center text-xs leading-5 font-bold text-highlight-foreground tabular-nums"
            }
          >
            {!narrow && count}
          </span>
          <span className="sr-only">, {count} por atender</span>
        </>
      )}
    </Link>
  )
}
