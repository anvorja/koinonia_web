import { ChevronDown } from "lucide-react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { useWelcomeContents } from "@/features/welcome/hooks/useWelcomeContents"

export function WelcomePage() {
  const contents = useWelcomeContents()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Primeros Pasos"
        description="Conoce la iglesia a tu ritmo. No necesitas una cuenta para leer esto."
      />
      <QueryState
        query={contents}
        empty="Estamos preparando esta sección. Mientras tanto, puedes consultar la agenda."
      >
        {(items) => (
          <div className="divide-y panel px-5">
            {items.map((content) => (
              <details key={content.slug} className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 rounded-lg py-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                  <span className="flex-1 space-y-1">
                    <span className="block text-lg font-semibold">
                      {content.title}
                    </span>
                    <span className="block text-muted-foreground">
                      {content.summary}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden
                    className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <p className="max-w-prose pb-6 text-lg leading-relaxed whitespace-pre-line">
                  {content.body}
                </p>
              </details>
            ))}
          </div>
        )}
      </QueryState>
      <section className="max-w-prose space-y-4">
        <h2 className="text-xl font-semibold">Te acompañamos</h2>
        <p>
          Si vienes por primera vez, alguien puede recibirte y acompañarte. Para
          pedirlo necesitas una cuenta; si prefieres no crearla, búscanos en la
          entrada.
        </p>
        <Link
          to="/acompanamiento"
          className={buttonVariants({ variant: "secondary" })}
        >
          Quiero que me acompañen
        </Link>
      </section>
    </div>
  )
}
