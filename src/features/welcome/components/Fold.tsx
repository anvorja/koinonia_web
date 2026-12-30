import { ChevronDown } from "lucide-react"

/** A title that opens to show its text. */
export function Fold({
  title,
  summary,
  children,
}: {
  title: string
  summary: string
  children: string
}) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-lg py-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <span className="flex-1 space-y-1">
          <span className="block text-lg font-semibold">{title}</span>
          <span className="block text-muted-foreground">{summary}</span>
        </span>
        <ChevronDown
          aria-hidden
          className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <p className="max-w-prose pb-6 text-lg leading-relaxed whitespace-pre-line">
        {children}
      </p>
    </details>
  )
}
