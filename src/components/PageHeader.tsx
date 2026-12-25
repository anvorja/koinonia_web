import { useEffect } from "react"
import type { ReactNode } from "react"

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  /** On a large screen they stay beside the title. */
  actions?: ReactNode
}) {
  useEffect(() => {
    document.title = `${title} | Koinonía`
  }, [title])
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="min-w-0 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight break-words">
          {title}
        </h1>
        {description && (
          <p className="max-w-prose text-lg text-muted-foreground lg:text-base">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>
      )}
    </header>
  )
}
