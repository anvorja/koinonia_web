import { cn } from "cn"
import { buttonVariants } from "@/components/ui/button"

/** A group that a leader made outside. Nobody has to be there to take part. */
export function WhatsAppGroup({ link, name }: { link: string; name: string }) {
  return (
    <div className="max-w-prose space-y-3 rounded-panel bg-secondary p-4">
      <p>
        Hay un grupo de WhatsApp. Entrar es opcional: quienes estén allí verán
        tu número de teléfono. Si no entras, sigues participando igual y te
        enteras por aquí.
      </p>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir el grupo de WhatsApp de ${name}`}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Abrir en WhatsApp
      </a>
    </div>
  )
}

export const whatsAppHelp =
  "Crea el grupo en WhatsApp, elige «Invitar mediante enlace» y pégalo aquí. Lo ven solo las personas que aceptas."
