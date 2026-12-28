import { PanelLeft } from "lucide-react"
import { AccountButton } from "@/app/AccountButton"
import { Brand } from "@/app/Brand"
import { SectionSearch } from "@/app/SectionSearch"
import { SideList } from "@/app/SideList"
import { Button } from "@/components/ui/button"
import { NoticeBell } from "@/features/notices/components/NoticeBell"

export function DesktopNavigation({
  narrow,
  onToggle,
}: {
  narrow: boolean
  onToggle: () => void
}) {
  return (
    <div className="sticky top-0 flex h-dvh flex-col border-r bg-sidebar">
      <div
        className={`flex items-center gap-2 px-3.5 pt-4 pb-4 ${narrow ? "flex-col" : "justify-between"}`}
      >
        <Brand narrow={narrow} />
        <div className={`flex items-center ${narrow ? "flex-col gap-1" : ""}`}>
          <NoticeBell />
          <Button
            variant="ghost"
            size="icon"
            aria-expanded={!narrow}
            aria-label={narrow ? "Mostrar el menú" : "Contraer el menú"}
            title={narrow ? "Mostrar el menú" : "Contraer el menú"}
            onClick={onToggle}
            className="text-muted-foreground aria-expanded:not-hover:bg-transparent"
          >
            <PanelLeft aria-hidden />
          </Button>
        </div>
      </div>
      <div className="px-2.5 pb-3">
        <SectionSearch narrow={narrow} />
      </div>
      <SideList narrow={narrow} />
      <div className="grid border-t p-2">
        <AccountButton narrow={narrow} side="top" />
      </div>
    </div>
  )
}
