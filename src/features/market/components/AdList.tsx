import type { ReactNode } from "react"

export function AdList({
  title,
  empty,
  children,
}: {
  title: string
  empty?: string
  children: ReactNode[]
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children.length > 0 ? (
        <ul className="max-w-3xl divide-y panel px-5">{children}</ul>
      ) : (
        <p className="text-muted-foreground">{empty}</p>
      )}
    </section>
  )
}
