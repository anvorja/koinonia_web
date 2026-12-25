import { useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"
import { changeVerification } from "@/features/roles/api/roles"
import type { Person } from "@/features/roles/api/roles"
import { useRoleChange } from "@/features/roles/hooks/useRoleChange"

export function PersonVerification({ person }: { person: Person }) {
  const [confirming, setConfirming] = useState(false)
  const change = useRoleChange(changeVerification)
  const verified = person.verification === "VERIFIED"
  const name = person.displayName ?? "esta persona"
  const label = verified
    ? `Retirar la verificación de ${name}`
    : `Verificar a ${name}`

  return (
    <div className="space-y-3">
      {confirming ? (
        <ConfirmPanel
          label={label}
          message={
            verified
              ? "Dejará de ver lo que es de la comunidad. Si tiene roles, no funcionarán hasta que la verifiquen de nuevo."
              : "Hazlo solo si sabes quién es y confirmaste su código. Verá lo que es de la comunidad."
          }
          confirmLabel={verified ? "Retirar verificación" : "Verificar"}
          pendingLabel="Guardando…"
          pending={change.isPending}
          onConfirm={() =>
            change.mutate(
              { personId: person.id, verified: !verified },
              { onSuccess: () => setConfirming(false) }
            )
          }
          onCancel={() => setConfirming(false)}
        />
      ) : (
        <Button
          variant={verified ? "ghost" : "outline"}
          className={verified ? "-mx-5" : undefined}
          aria-label={label}
          onClick={() => setConfirming(true)}
        >
          {verified ? "Retirar verificación" : "Verificar"}
        </Button>
      )}
      {change.error && (
        <p role="alert" className="text-destructive">
          {change.error.message}
        </p>
      )}
    </div>
  )
}
