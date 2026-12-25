import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { useUpdateName } from "@/features/profile/hooks/useUpdateName"
import { useAuth } from "@/hooks/useAuth"
import { ApiError } from "@/lib/api"

export function ProfileNameForm() {
  const { account } = useAuth()
  const [name, setName] = useState(account?.displayName ?? "")
  const update = useUpdateName()
  const id = useId()

  const error = update.error
    ? (update.error instanceof ApiError && update.error.details.displayName) ||
      update.error.message
    : null

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!update.isPending) update.mutate(name)
  }

  return (
    <form onSubmit={save} noValidate className="max-w-md space-y-3">
      <label htmlFor={id} className="block font-medium">
        Nombre visible
      </label>
      <input
        id={id}
        value={name}
        maxLength={60}
        autoComplete="nickname"
        enterKeyHint="done"
        aria-invalid={error !== null}
        aria-describedby={`${id}-help`}
        onChange={(event) => {
          setName(event.target.value)
          update.reset()
        }}
        className={fieldClass}
      />
      <p
        id={`${id}-help`}
        role={error ? "alert" : undefined}
        className={error ? "text-destructive" : "text-muted-foreground"}
      >
        {error ??
          "Lo ves tú y quienes administran la iglesia. La comunidad, solo si lo decides en «Privacidad»."}
      </p>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Guardando…" : "Guardar nombre"}
        </Button>
        <span role="status" className="font-medium">
          {update.isSuccess && "Guardado"}
        </span>
      </div>
    </form>
  )
}
