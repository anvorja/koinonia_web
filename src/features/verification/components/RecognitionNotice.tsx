import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import { useOwnDeclaration } from "@/features/verification/hooks/useDeclarations"

const states = {
  none: {
    text: "¿Ya asistes a la iglesia? Envía tus datos y la oficina confirmará tu cuenta.",
    action: "Pedir la verificación",
  },
  OPEN: {
    text: "La oficina ya recibió tus datos y los está revisando.",
    action: "Ver lo que envié",
  },
  REJECTED: {
    text: "La oficina respondió: todavía no pudo confirmar tu cuenta.",
    action: "Leer la respuesta",
  },
}

/** On the home page of who is not in the community yet. */
export function RecognitionNotice() {
  const own = useOwnDeclaration()
  if (!own.data) return null
  const { text, action } = states[own.data.declaration?.status ?? "none"]
  return (
    <section className="space-y-4 rounded-2xl bg-card p-6">
      <h2 className="text-xl font-semibold">Verificar tu cuenta</h2>
      <p className="max-w-prose">{text}</p>
      <Link to="/verificacion" className={cn(buttonVariants())}>
        {action}
      </Link>
    </section>
  )
}
