import { cn } from "cn"
import { Link } from "react-router"
import { LostFriend } from "@/app/LostFriend"
import { buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { useDocumentTitle } from "@/hooks/useDocumentTitle"

const TITLE = "No encontramos esta página"
const FOCUS = "focus-visible:border-brand focus-visible:ring-brand-foreground"

export function NotFoundPage() {
  const { status } = useAuth()
  useDocumentTitle(TITLE)
  return (
    <section className="group grid overflow-hidden rounded-panel bg-brand text-brand-foreground lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-2 lg:items-center">
      <LostFriend className="w-full px-10 pt-7 sm:px-16 sm:pt-10 lg:order-last lg:px-0 lg:py-12 lg:pr-12" />
      <div className="space-y-7 p-6 sm:p-10 lg:pr-0 xl:p-14 xl:pr-0">
        <div className="space-y-4">
          <h1 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl xl:text-5xl">
            {TITLE}
          </h1>
          <p className="max-w-[38ch] text-lg text-brand-muted">
            Puede que el enlace haya cambiado o que le falte una letra. Desde el
            inicio encuentras lo demás.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to={status === "authenticated" ? "/inicio" : "/"}
            data-way-home
            className={cn(
              buttonVariants(),
              "border-highlight bg-highlight bg-clip-border text-highlight-foreground hover:bg-[color-mix(in_oklch,var(--highlight),white_20%)]",
              FOCUS
            )}
          >
            Volver al inicio
          </Link>
          <Link
            to="/agenda"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "border-brand-muted/60 hover:bg-brand-foreground/10 hover:text-brand-foreground dark:hover:bg-brand-foreground/10",
              FOCUS
            )}
          >
            Ver la agenda
          </Link>
        </div>
      </div>
    </section>
  )
}
