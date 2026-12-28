import { Bell } from "lucide-react"
import { NavLink } from "react-router"
import { useInbox } from "@/features/notices/hooks/useNotices"
import { useAuth } from "@/hooks/useAuth"

export function NoticeBell() {
  const { status } = useAuth()
  const unread = useInbox().data?.unread ?? 0
  if (status !== "authenticated") return null
  return (
    <NavLink
      to="/avisos"
      aria-label={unread > 0 ? `Avisos, ${unread} sin leer` : "Avisos"}
      className="relative grid size-11 shrink-0 place-items-center rounded-button text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground desk:size-9"
    >
      <Bell aria-hidden className="size-5" />
      {unread > 0 && (
        <span
          aria-hidden
          className="absolute top-0.5 right-0 min-w-5 rounded-full bg-highlight px-1 text-center text-xs leading-5 font-bold text-highlight-foreground tabular-nums"
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </NavLink>
  )
}
