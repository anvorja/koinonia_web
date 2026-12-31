import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput } from "@/components/ui/labeled"
import { useAddDevice } from "@/features/backups/hooks/useBackups"
import { useAuth } from "@/hooks/useAuth"

export function AddDevice({ onClose }: { onClose?: () => void }) {
  const { account } = useAuth()
  const [name, setName] = useState("")
  const [signed, setSigned] = useState(false)
  const add = useAddDevice()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (add.isPending) return
    add.mutate(
      { name, signed, person: account?.displayName ?? "Koinonía" },
      { onSuccess: onClose }
    )
  }
  return (
    <form onSubmit={submit} className="max-w-xl space-y-4">
      <p>
        Agrega el equipo con el que vas a confirmar. Usa su huella, su rostro o
        su PIN, como cuando lo desbloqueas. Si este computador no tiene, elige
        tu celular y escanea el código QR que aparece.
      </p>
      <p className="text-muted-foreground">
        Koinonía no recibe ni guarda tu huella ni tu rostro.
      </p>
      <LabeledInput
        label="Nombre del equipo"
        help="Para reconocerlo. Por ejemplo, «PC de la oficina»."
        maxLength={40}
        required
        value={name}
        onChange={({ target }) => setName(target.value)}
      />
      <Check
        label="Firmé el compromiso de confidencialidad ante las directivas de la iglesia"
        checked={signed}
        onChange={setSigned}
      />
      <FormResult error={add.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          variant="go"
          disabled={!name.trim() || !signed || add.isPending}
        >
          {add.isPending ? "Esperando la confirmación…" : "Agregar equipo"}
        </Button>
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose}>
            Volver
          </Button>
        )}
      </div>
    </form>
  )
}
