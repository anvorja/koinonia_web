import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { hostGroup, stopHosting } from "@/features/groups/api/groups"
import { useGroupChange } from "@/features/groups/hooks/useGroups"

/** Nobody else can say yes for the person who lives there. */
export function HostAnswer({ id }: { id: string }) {
  const [place, setPlace] = useState("")
  const [missing, setMissing] = useState(false)
  const accept = useGroupChange(hostGroup)
  const refuse = useGroupChange(stopHosting)
  const pending = accept.isPending || refuse.isPending
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    if (!place.trim()) return setMissing(true)
    accept.mutate({ id, place })
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Recibir el grupo en tu casa"
      className="max-w-xl space-y-4 rounded-panel bg-secondary p-5"
    >
      <p>
        Te preguntan si este grupo se puede reunir en tu casa. Es tu decisión, y
        puedes cambiarla cuando quieras.
      </p>
      <LabeledInput
        label="Tu dirección"
        maxLength={200}
        autoComplete="street-address"
        value={place}
        help="La ven el pastor que aprueba el grupo, su líder y quienes entren."
        onChange={(event) => {
          setPlace(event.target.value)
          setMissing(false)
          accept.reset()
        }}
      />
      <FormResult
        error={
          missing
            ? new Error("Escribe tu dirección para recibirlo.")
            : (accept.error ?? refuse.error)
        }
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {accept.isPending ? "Guardando…" : "Sí, recibirlo en mi casa"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => refuse.mutate(id)}
        >
          {refuse.isPending ? "Guardando…" : "No puedo"}
        </Button>
      </div>
    </form>
  )
}
