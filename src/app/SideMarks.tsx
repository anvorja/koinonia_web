import { LockKeyhole } from "lucide-react"

/** What a section or a group says next to its name. */
export function SideMarks({
  narrow = false,
  locked,
  count,
}: {
  narrow?: boolean
  locked: boolean
  count: number
}) {
  return (
    <>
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
    </>
  )
}
