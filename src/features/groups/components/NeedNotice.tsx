import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import type { Need } from "@/features/groups/api/groups"

const needs: Record<Need, { text: string; to: string; label: string }> = {
  CONSENT: {
    text: "Para entrar a un grupo o proponer uno, primero activa «Guardar mis datos».",
    to: "/perfil/privacidad",
    label: "Ir a Privacidad",
  },
  ADULT: {
    text: "Los grupos se reúnen en casas, por eso son para mayores de edad. Escribe tu fecha de nacimiento.",
    to: "/perfil/datos",
    label: "Ir a Tus datos",
  },
}

export function NeedNotice({ need }: { need: Need }) {
  const { text, to, label } = needs[need]
  return (
    <div className="max-w-3xl space-y-4 rounded-panel bg-secondary p-5">
      <p className="max-w-prose">{text}</p>
      <Link to={to} className={cn(buttonVariants({ variant: "outline" }))}>
        {label}
      </Link>
    </div>
  )
}
