import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import type { Need } from "@/features/volunteers/api/volunteers"

const needs: Record<Need, { text: string; to: string; label: string }> = {
  CONSENT: {
    text: "primero activa «Guardar mis datos».",
    to: "/perfil/privacidad",
    label: "Ir a Privacidad",
  },
  ADULT: {
    text: "debes ser mayor de edad. Escribe tu fecha de nacimiento.",
    to: "/perfil/datos",
    label: "Ir a Tus datos",
  },
}

export function NeedNotice({ need, purpose }: { need: Need; purpose: string }) {
  const { text, to, label } = needs[need]
  return (
    <div className="max-w-3xl space-y-4 rounded-panel bg-secondary p-5">
      <p className="max-w-prose">
        Para {purpose}, {text}
      </p>
      <Link to={to} className={cn(buttonVariants({ variant: "outline" }))}>
        {label}
      </Link>
    </div>
  )
}
