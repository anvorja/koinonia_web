import { Check } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "cn"

/** One of the steps, which only make sense in their order. */
export function Step({
  number,
  title,
  done,
  children,
}: {
  number: number
  title: string
  done: boolean
  children: ReactNode
}) {
  return (
    <li className="flex gap-4 py-6">
      <span
        aria-hidden
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full border font-semibold tabular-nums",
          done && "border-transparent bg-primary text-primary-foreground"
        )}
      >
        {done ? <Check className="size-4" /> : number}
      </span>
      <div className="min-w-0 flex-1 space-y-4">
        <h2 className="text-lg font-semibold">
          {title}
          {done && <span className="sr-only"> (listo)</span>}
        </h2>
        {children}
      </div>
    </li>
  )
}
