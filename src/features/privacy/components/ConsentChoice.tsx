import { useId, useState } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import type { Choice, Privacy } from "@/features/privacy/api/privacy"
import { useDecision } from "@/features/privacy/hooks/usePrivacy"
import { purposes } from "@/features/privacy/purposes"

/** One permission. It is off until the person turns it on. */
export function ConsentChoice({
  privacy,
  choice,
}: {
  privacy: Privacy
  choice: Choice
}) {
  const id = useId()
  const [confirming, setConfirming] = useState(false)
  const decision = useDecision()
  const { title, text } = purposes[choice.purpose]
  const given = choice.status === "GIVEN"
  const parent = privacy.choices.find(
    ({ purpose }) => purpose === choice.requires
  )
  const missing = parent && parent.status !== "GIVEN" ? parent : undefined
  const decide = (granted: boolean) =>
    decision.mutate(
      {
        purpose: choice.purpose,
        granted,
        policyVersion: privacy.policyVersion,
      },
      { onSuccess: () => setConfirming(false) }
    )
  return (
    <li className="space-y-3 py-4">
      <label className="flex min-h-12 cursor-pointer items-start gap-4 has-disabled:cursor-default">
        <span className="flex-1 space-y-1">
          <span className="block font-medium">{title}</span>
          <span id={`${id}-text`} className="block text-muted-foreground">
            {text}
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={given}
          disabled={
            decision.isPending ||
            confirming ||
            (!given && (missing !== undefined || !privacy.policyVersion))
          }
          aria-label={title}
          aria-describedby={`${id}-text ${id}-note`}
          onChange={(event) => {
            // This one also deletes data, so it asks first.
            if (!event.target.checked && choice.purpose === "PERSONAL_DATA")
              setConfirming(true)
            else decide(event.target.checked)
          }}
          className="mt-0.5 size-6 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </label>
      <p id={`${id}-note`} className="empty:hidden">
        {missing
          ? `Primero activa «${purposes[missing.purpose].title}».`
          : choice.status === "RENEWAL_NEEDED" &&
            "La política cambió. Léela y, si estás de acuerdo, actívalo de nuevo."}
      </p>
      {confirming && (
        <ConfirmPanel
          label="Dejar de guardar mis datos"
          message="Borraremos el teléfono, el barrio, la dirección, la fecha de nacimiento y la presentación que escribiste, tus talentos, tus contactos, tu familia y tu hogar, tu punto en el mapa, y tu solicitud de verificación si espera respuesta. Se apagarán los demás permisos. Los datos oficiales de la iglesia no cambian."
          confirmLabel="Borrar y desactivar"
          pendingLabel="Borrando…"
          pending={decision.isPending}
          error={decision.error}
          danger
          onConfirm={() => decide(false)}
          onCancel={() => setConfirming(false)}
        />
      )}
      {decision.error && !confirming && (
        <p role="alert" className="text-destructive">
          {decision.error.message}
        </p>
      )}
    </li>
  )
}
