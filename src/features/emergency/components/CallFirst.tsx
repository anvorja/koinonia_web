import { cn } from "cn"
import { Phone } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"

/** The church never takes the place of the authorities. */
export function CallFirst() {
  return (
    <section className="flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-panel bg-secondary p-5 text-secondary-foreground">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">
          Si alguien está en peligro, llama al 123
        </h2>
        <p>Koinonía no reemplaza a las autoridades.</p>
      </div>
      <a href="tel:123" className={cn(buttonVariants())}>
        <Phone aria-hidden className="size-5" />
        Llamar al 123
      </a>
    </section>
  )
}
