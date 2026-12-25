import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"

/** Shown while the roles of the person wait for a second factor. */
export function SecondFactorNotice() {
  const { account, confirmIdentity } = useAuth()
  if (!account?.secondFactorNeeded) return null
  return (
    <section className="max-w-xl space-y-4 rounded-2xl bg-secondary p-6">
      <h2 className="text-xl font-semibold">Confirma que eres tú</h2>
      <p>
        Tu rol te permite cuidar información de otras personas. Para usarlo,
        confirma tu ingreso con el código de tu app de autenticación. Si es la
        primera vez, te ayudamos a configurarla.
      </p>
      <Button onClick={confirmIdentity}>Confirmar con un código</Button>
    </section>
  )
}
