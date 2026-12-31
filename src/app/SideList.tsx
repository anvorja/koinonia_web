import { useEffect, useRef, useState } from "react"
import { useLocation } from "react-router"
import { SideGroup } from "@/app/SideGroup"
import { SideLink } from "@/app/SideLink"
import { useSideItems } from "@/app/useMainItems"
import { useOffice } from "@/features/office/hooks/useOffice"
import { useOfficeWork } from "@/features/office/hooks/useOfficeWork"
import { inGroups, isCurrent } from "@/features/office/sections"

/** Large screens: every section at hand. Narrow, only the icons, with their name as a hint. */
export function SideList({ narrow }: { narrow: boolean }) {
  const { locked, sections } = useOffice()
  const work = useOfficeWork()
  const { pathname } = useLocation()
  const { daily, groups } = useSideItems()
  const entries = inGroups(sections)
  const here = [...groups, ...entries].find(
    (entry) =>
      "sections" in entry &&
      entry.sections.some((section) => isCurrent(section, pathname))
  )?.label
  // One at a time keeps the list short, and the one of this page opens by itself.
  const [open, setOpen] = useState<string | null>(here ?? null)
  const [last, setLast] = useState(here)
  if (last !== here) {
    setLast(here)
    if (here) setOpen(here)
  }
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
        {daily.map((place) => (
          <li key={place.to}>
            <SideLink
              to={place.to}
              label={place.label}
              Icon={place.Icon}
              narrow={narrow}
              current={isCurrent(place, pathname)}
            />
          </li>
        ))}
        {groups.map((group) => {
          // One alone does not need to be opened.
          const [only, another] = group.sections
          return (
            <li key={group.label}>
              {another ? (
                <SideGroup
                  group={group}
                  {...{ narrow, pathname }}
                  locked={false}
                  work={{}}
                  open={open === group.label}
                  onToggle={() =>
                    setOpen(open === group.label ? null : group.label)
                  }
                />
              ) : (
                <SideLink
                  to={only.to}
                  label={only.label}
                  Icon={only.Icon}
                  narrow={narrow}
                  current={isCurrent(only, pathname)}
                />
              )}
            </li>
          )
        })}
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
            {entries.map((entry) =>
              "to" in entry ? (
                <li key={entry.to}>
                  <SideLink
                    {...entry}
                    {...{ narrow, locked }}
                    count={work[entry.to]}
                    current={isCurrent(entry, pathname)}
                  />
                </li>
              ) : (
                <li key={entry.label}>
                  <SideGroup
                    group={entry}
                    {...{ narrow, locked, work, pathname }}
                    open={open === entry.label}
                    onToggle={() =>
                      setOpen(open === entry.label ? null : entry.label)
                    }
                  />
                </li>
              )
            )}
          </ul>
        </section>
      )}
    </nav>
  )
}
