import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import type { Family } from "@/features/family/api/family"

const needs = {
  VERIFICATION: {
    text: "Se abre cuando la iglesia verifica tu cuenta.",
    to: "/verificacion",
    label: "Verificar mi cuenta",
  },
  CONSENT: {
    text: "Para usarlo, permite que la iglesia guarde tus datos.",
    to: "/perfil/privacidad",
    label: "Privacidad",
  },
  ADULT: {
    text: "Es para mayores de 18 años. Escribe tu fecha de nacimiento en «Tus datos» para seguir.",
    to: "/perfil/datos",
    label: "Tus datos",
  },
}

/** What is missing before taking part. */
export function FamilyNeeds({ need }: { need: NonNullable<Family["needs"]> }) {
  const { text, to, label } = needs[need]
  return (
    <div className="flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-panel bg-secondary px-5 py-4 text-secondary-foreground">
      <p className="max-w-prose font-medium">{text}</p>
      <Link to={to} className={cn(buttonVariants({ variant: "outline" }))}>
        {label}
      </Link>
    </div>
  )
}
