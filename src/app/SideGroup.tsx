import { Menu } from "@base-ui/react/menu"
import { ChevronDown } from "lucide-react"
import { useId } from "react"
import { Link } from "react-router"
import { SideLink } from "@/app/SideLink"
import { SideMarks } from "@/app/SideMarks"
import { isCurrent } from "@/features/office/sections"
import type { FoldedGroup } from "@/features/office/sections"

type Props = {
  group: FoldedGroup
  narrow: boolean
  locked: boolean
  work: Record<string, number>
  pathname: string
  open: boolean
  onToggle: () => void
}

/** Sections that belong together. Closed, it still says how much waits inside. */
export function SideGroup({ narrow, ...props }: Props) {
  return narrow ? <FlyoutGroup {...props} /> : <FoldingGroup {...props} />
}

const waiting = (
  { sections }: FoldedGroup,
  work: Record<string, number>
): number => sections.reduce((sum, { to }) => sum + (work[to] ?? 0), 0)

function FoldingGroup({
  group,
  locked,
  work,
  pathname,
  open,
  onToggle,
}: Omit<Props, "narrow">) {
  const id = useId()
  const { label, Icon, sections } = group
  const here = sections.some((section) => isCurrent(section, pathname))
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={`side-link w-full text-left ${here ? "text-foreground" : ""}`}
      >
        <Icon
          aria-hidden
          className={`size-4.5 shrink-0 ${here ? "text-link" : ""}`}
        />
        <span className="min-w-0 flex-1 leading-tight">{label}</span>
        {!open && <SideMarks locked={locked} count={waiting(group, work)} />}
        <ChevronDown
          aria-hidden
          className={`size-4 shrink-0 motion-safe:transition-transform ${open ? "" : "-rotate-90"}`}
        />
      </button>
      <ul
        id={id}
        hidden={!open}
        className="my-0.5 ml-4.5 space-y-0.5 border-l pl-2.5"
      >
        {sections.map((section) => (
          <li key={section.to}>
            <SideLink
              to={section.to}
              label={section.label}
              locked={locked}
              count={work[section.to]}
              current={isCurrent(section, pathname)}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

/** With the menu narrow, the sections open beside their icon. */
function FlyoutGroup({
  group,
  locked,
  work,
  pathname,
}: Omit<Props, "narrow" | "open" | "onToggle">) {
  const { label, Icon, sections } = group
  const here = sections.some((section) => isCurrent(section, pathname))
  return (
    <Menu.Root>
      <Menu.Trigger
        title={label}
        className={`side-link w-full justify-center data-popup-open:bg-sidebar-current ${here ? "bg-sidebar-current text-link" : ""}`}
      >
        <Icon aria-hidden className="size-4.5 shrink-0" />
        <span className="sr-only">{label}</span>
        <SideMarks narrow locked={locked} count={waiting(group, work)} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          side="right"
          align="start"
          sideOffset={10}
          className="z-20"
        >
          <Menu.Popup className="min-w-56 rounded-panel border bg-popover p-1.5 text-popover-foreground shadow-[0_0.75rem_2rem_-0.5rem_rgb(0_0_0/0.35)] outline-none">
            <Menu.Group>
              <Menu.GroupLabel className="px-2.5 py-1.5 text-sm text-muted-foreground">
                {label}
              </Menu.GroupLabel>
              {sections.map((section) => (
                <Menu.Item
                  key={section.to}
                  render={
                    <Link
                      to={section.to}
                      aria-current={
                        isCurrent(section, pathname) ? "page" : undefined
                      }
                    />
                  }
                  className="side-link data-highlighted:bg-sidebar-current data-highlighted:text-foreground"
                >
                  <span className="flex-1">{section.label}</span>
                  <SideMarks locked={locked} count={work[section.to] ?? 0} />
                </Menu.Item>
              ))}
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
