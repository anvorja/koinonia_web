import { useDoneNotice } from "@/features/publishing/hooks/useDoneNotice"

export function DoneNotice() {
  return (
    <p
      role="status"
      className="rounded-panel bg-secondary px-5 py-4 font-medium text-secondary-foreground empty:hidden"
    >
      {useDoneNotice()}
    </p>
  )
}
