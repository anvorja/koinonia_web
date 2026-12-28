import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"

const needs = {
  CONSENT: {
    text: "Para usarlo, permite que la iglesia guarde tus datos.",
    to: "/perfil/privacidad",
    label: "Privacidad",
  },
  APPEAR: {
    text: "Tu casa ya está marcada y nadie la ve. Para ver quién vive cerca, activa «Aparecer en Cerca de Ti»: así todos se ven entre sí.",
    to: "/perfil/privacidad",
    label: "Privacidad",
  },
  PROFILE: {
    text: "Tu perfil todavía no se muestra. Escribe tu fecha de nacimiento en «Tus datos»: es para mayores de 18 años.",
    to: "/perfil/datos",
    label: "Tus datos",
  },
}

/** What is missing before searching. */
export function Needs({ need }: { need: keyof typeof needs }) {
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
