import type { ReactNode } from "react"
import { useDocumentTitle } from "@/hooks/useDocumentTitle"

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: ReactNode
  /** On a large screen they stay beside the title. */
  actions?: ReactNode
}) {
  useDocumentTitle(title)
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="min-w-0 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight break-words desk:text-[1.625rem]">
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
