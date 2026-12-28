import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { AccountButton } from "@/app/AccountButton"
import { Brand } from "@/app/Brand"
import { SectionSearch } from "@/app/SectionSearch"
import { SideList } from "@/app/SideList"
import { NoticeBell } from "@/features/notices/components/NoticeBell"

/** The bar over the whole page: the mark, the search and the account. */
export function TopBar() {
  return (
    <header className="sticky top-0 z-10 col-span-full grid h-14 grid-cols-[1fr_minmax(16rem,26rem)_1fr] items-center gap-4 border-b bg-sidebar px-4">
      <Brand />
      <SectionSearch />
      <div className="flex min-w-0 items-center justify-end gap-2">
        <NoticeBell />
        <AccountButton side="bottom" />
      </div>
    </header>
  )
}

export function DesktopNavigation({
  narrow,
  onToggle,
}: {
  narrow: boolean
  onToggle: () => void
}) {
  const Icon = narrow ? PanelLeftOpen : PanelLeftClose
  const label = narrow ? "Mostrar el menú" : "Contraer el menú"
  return (
    <div className="sticky top-14 flex h-[calc(100dvh-3.5rem)] flex-col border-r bg-sidebar pt-4">
      <SideList narrow={narrow} />
      <div className="border-t p-2.5">
        <button
          type="button"
          aria-expanded={!narrow}
          title={narrow ? label : undefined}
          onClick={onToggle}
          className={`side-link w-full ${narrow ? "justify-center" : ""}`}
        >
          <Icon aria-hidden className="size-4.5 shrink-0" />
          <span className={narrow ? "sr-only" : ""}>{label}</span>
        </button>
      </div>
    </div>
  )
}
