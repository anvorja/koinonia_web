import { useEffect } from "react"

export function PageHeader({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  useEffect(() => {
    document.title = `${title} | Koinonía`
  }, [title])
  return (
    <header className="space-y-2">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
      {description && (
        <p className="max-w-prose text-lg text-muted-foreground">
          {description}
        </p>
      )}
    </header>
  )
}
