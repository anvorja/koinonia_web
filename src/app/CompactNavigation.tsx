import { NavLink } from "react-router"
import { Brand } from "@/app/Brand"
import { useMainItems } from "@/app/useMainItems"
import { NoticeBell } from "@/features/notices/components/NoticeBell"

/** Phones and tablets: a few places within reach of the thumb. */
export function CompactNavigation() {
  return (
    <>
      <div className="flex items-center justify-between gap-3 px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))]">
        <Brand />
        <NoticeBell />
      </div>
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
