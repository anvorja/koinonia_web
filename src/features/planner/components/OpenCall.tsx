import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useOpenCalls } from "@/features/planner/hooks/usePlanner"

const list = new Intl.ListFormat("es", { type: "disjunction" })

/** Said to everyone and to nobody in particular. Nobody has to answer. */
export function OpenCall() {
  const { data } = useOpenCalls(true)
  if (!data || data.length === 0) return null
  return (
    <section
      aria-labelledby="ofrecer-hogar"
      className="max-w-3xl space-y-4 rounded-panel bg-secondary p-5"
    >
      <h2 id="ofrecer-hogar" className="text-lg font-semibold">
        ¿Te gustaría ofrecer tu hogar?
      </h2>
      <p className="max-w-prose">
        La iglesia busca casas para reunirse cerca de {list.format(data)}. Si
        quieres y puedes, cuéntanos.
      </p>
      <Link
        to="/grupos/mi-casa"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Ver cómo funciona
      </Link>
    </section>
  )
}
