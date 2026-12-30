import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"
import { useChangePassword } from "@/features/profile/hooks/useChangePassword"

export function PasswordSetting({ email }: { email: string | null }) {
  const [asking, setAsking] = useState(false)
  const change = useChangePassword()
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Contraseña</h2>
      <p className="max-w-prose">
        Cámbiala si crees que alguien más la sabe. Te enviamos un código por
        correo para confirmar que eres tú.
      </p>
      <Button variant="outline" onClick={() => setAsking(true)}>
        Cambiar contraseña
      </Button>
      {asking && (
        <ConfirmPanel
          label="Cambiar contraseña"
          message={`Se cierran todas tus sesiones, en los navegadores y en la app. En la página que se abre escribe ${email ?? "tu correo"} y usa el código que te llega. Después ingresas con la contraseña nueva y, si usas una app de autenticación, con su código.`}
          confirmLabel="Cerrar todo y continuar"
          pendingLabel="Cerrando tus sesiones…"
          pending={change.isPending || change.isSuccess}
          error={change.error}
          onConfirm={() => change.mutate()}
          onCancel={() => setAsking(false)}
        />
      )}
    </section>
  )
}
