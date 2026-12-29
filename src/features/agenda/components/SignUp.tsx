import { useState } from "react"
import { cn } from "cn"
import { CircleCheck } from "lucide-react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button, buttonVariants } from "@/components/ui/button"
import type { ChurchEvent, SignUpNeed } from "@/features/agenda/api/events"
import {
  useOwnSignUps,
  useSignUpChange,
} from "@/features/agenda/hooks/useSignUps"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

const needs: Record<SignUpNeed, { text: string; to: string; label: string }> = {
  NAME: {
    text: "Para inscribirte, primero escribe tu nombre.",
    to: "/perfil",
    label: "Ir a Perfil",
  },
  CONSENT: {
    text: "Para inscribirte, primero activa «Guardar mis datos».",
    to: "/perfil/privacidad",
    label: "Ir a Privacidad",
  },
  ADULT: {
    text: "La inscripción es para mayores de edad. Escribe tu fecha de nacimiento.",
    to: "/perfil/datos",
    label: "Ir a Tus datos",
  },
}

function spotsLeft(spots: number | null) {
  if (spots === null) return null
  if (spots === 0) return "Ya no quedan cupos."
  return spots === 1 ? "Queda 1 cupo." : `Quedan ${spots} cupos.`
}

/** Only for an event that takes people, or where this person already has a place. */
export function SignUp({ event }: { event: ChurchEvent }) {
  const { status, account } = useAuth()
  const own = useOwnSignUps().data
  const change = useSignUpChange()
  const [asked, setAsked] = useState(false)
  const { id, title, open, spots, cancelled } = event
  const signedUp = own?.events.includes(id) ?? false
  if (cancelled || (!open && !signedUp)) return null
  const button = () => {
    if (status === "anonymous") {
      return (
        <Link
          to="/ingresar"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Ingresar para inscribirte
        </Link>
      )
    }
    if (!own || isTechnical(account)) return null
    if (signedUp) {
      return (
        <Button
          variant="outline"
          aria-label={`Ya no voy a ${title}`}
          disabled={change.isPending}
          onClick={() => change.mutate({ id, going: false })}
        >
          {change.isPending ? "Guardando…" : "Ya no voy"}
        </Button>
      )
    }
    if (own.need && asked) {
      const { text, to, label } = needs[own.need]
      return (
        <div className="space-y-3 rounded-control bg-secondary p-4">
          <p role="status">{text}</p>
          <Link to={to} className={cn(buttonVariants({ variant: "outline" }))}>
            {label}
          </Link>
        </div>
      )
    }
    return (
      <Button
        variant="go"
        aria-label={`Inscribirme en ${title}`}
        disabled={change.isPending}
        onClick={() =>
          own.need ? setAsked(true) : change.mutate({ id, going: true })
        }
      >
        {change.isPending ? "Guardando…" : "Inscribirme"}
      </Button>
    )
  }
  return (
    <div className="space-y-3 pt-2">
      {signedUp ? (
        <p className="flex items-center gap-2 font-semibold text-secondary-foreground">
          <CircleCheck aria-hidden className="size-5 shrink-0" />
          Ya te inscribiste
        </p>
      ) : (
        spots !== null && (
          <p className="text-muted-foreground">{spotsLeft(spots)}</p>
        )
      )}
      {(signedUp || spots !== 0) && button()}
      <FormResult error={change.error} />
    </div>
  )
}
