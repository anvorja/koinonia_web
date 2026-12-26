import { useSearchParams } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { useAuth } from "@/hooks/useAuth"

export function SignInPage() {
  const { signIn } = useAuth()
  const [params] = useSearchParams()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Ingresar"
        description="Si es tu primera vez, ahí mismo puedes crear tu cuenta."
      />
      {params.has("error") && (
        <p role="alert" className="max-w-prose">
          No pudimos completar el ingreso. Inténtalo de nuevo.
        </p>
      )}
      <p className="max-w-prose">
        Al crear tu cuenta te enviamos un código por correo. Si pides otro,
        puede tardar un minuto: usa el último que recibas y revisa el correo no
        deseado.
      </p>
      <Button onClick={signIn}>Continuar</Button>
      <div>
        <PolicyLink>Leer la política de datos</PolicyLink>
      </div>
    </div>
  )
}
