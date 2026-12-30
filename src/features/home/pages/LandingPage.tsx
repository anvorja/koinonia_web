import { Link } from "react-router"
import { cn } from "@/lib/utils"
import { QueryState } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import { EventList } from "@/features/agenda/components/EventList"
import { useEvents } from "@/features/agenda/hooks/useEvents"
import { WantedToday } from "@/features/sharing/components/WantedToday"
import { Schedule } from "@/features/welcome/components/Schedule"
import { useChurch } from "@/features/welcome/hooks/useChurch"
import { useAuth } from "@/hooks/useAuth"

export function LandingPage() {
  const events = useEvents()
  const church = useChurch()
  const { signIn } = useAuth()
  return (
    <div className="space-y-14">
      <title>Koinonía</title>
      <section className="space-y-6 rounded-panel bg-brand px-6 py-12 text-brand-foreground md:px-12 md:py-16">
        <h1 className="max-w-[16ch] text-4xl leading-tight font-bold tracking-tight md:text-5xl">
          Bienvenido, estamos felices de recibirte
        </h1>
        <p className="max-w-[45ch] text-lg text-brand-muted">
          Conoce la iglesia, mira cuándo nos reunimos y acércate cuando quieras.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/primeros-pasos"
            className={cn(
              buttonVariants(),
              "bg-highlight text-highlight-foreground hover:bg-highlight/90"
            )}
          >
            Conocer la iglesia
          </Link>
          <Button
            variant="ghost"
            className="border-brand-muted/60 text-brand-foreground hover:bg-brand-foreground/10 hover:text-brand-foreground dark:hover:bg-brand-foreground/10"
            onClick={signIn}
          >
            Ingresar
          </Button>
        </div>
      </section>
      {church.data && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold">Cuándo nos reunimos</h2>
          <Schedule days={church.data.schedule} />
        </section>
      )}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Próximos encuentros</h2>
        <QueryState
          query={events}
          empty="Todavía no hay encuentros publicados."
        >
          {(items) => <EventList events={items.slice(0, 3)} />}
        </QueryState>
        <Link to="/agenda" className={buttonVariants({ variant: "secondary" })}>
          Ver toda la agenda
        </Link>
      </section>
      <WantedToday />
    </div>
  )
}
