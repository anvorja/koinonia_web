import { ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useOffice } from "@/features/office/hooks/useOffice"
import { useAuth } from "@/hooks/useAuth"

/** Shown while the roles of the person wait for a second factor. */
export function SecondFactorNotice() {
  const { account, confirmIdentity } = useAuth()
  const { sections } = useOffice()
  if (!account?.secondFactorNeeded) return null
  return (
    <section className="rounded-panel bg-secondary p-6 lg:flex lg:items-start lg:gap-8 lg:p-8">
      <ShieldCheck
        aria-hidden
        className="hidden size-10 shrink-0 text-secondary-foreground lg:block"
      />
      <div className="max-w-prose flex-1 space-y-3">
        <h2 className="text-xl font-semibold">Confirma que eres tú</h2>
        <p>
          Tu rol cuida información de otras personas. Confirma tu ingreso con el
          código de tu app de autenticación. Si es la primera vez, te ayudamos a
          configurarla.
        </p>
        {sections.length > 0 && (
          <p>
            <span className="font-semibold">Se abrirán:</span>{" "}
            {sections.map(({ label }) => label).join("; ")}.
          </p>
        )}
        <p className="text-sm">
          El código se confirma en cada dispositivo. Si ya lo hiciste en tu
          celular o en otro computador, falta hacerlo en este.
        </p>
      </div>
      <Button className="mt-5 lg:mt-0" onClick={confirmIdentity}>
        Confirmar con un código
      </Button>
    </section>
  )
}
