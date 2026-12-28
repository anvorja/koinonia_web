import { cn } from "cn"
import type { ReactNode } from "react"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"

/** A titled part of a page, with a way to see all of it. */
export function Block({
  title,
  more,
  children,
}: {
  title: string
  more?: { to: string; label: string }
  children: ReactNode
}) {
  return (
    <section className="space-y-3">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 desk:min-h-9">
        <h2 className="text-xl font-semibold">{title}</h2>
        {more && (
          <Link
            to={more.to}
            className={cn(buttonVariants({ variant: "link" }), "px-0")}
          >
            {more.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
