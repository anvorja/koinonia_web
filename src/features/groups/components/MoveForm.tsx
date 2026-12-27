import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { moveGroup } from "@/features/groups/api/groups"
import type { OwnGroup } from "@/features/groups/api/groups"
import {
  HomeFields,
  emptyHome,
  isMissing,
  toHome,
} from "@/features/groups/components/HomeFields"
import { useGroupChange } from "@/features/groups/hooks/useGroups"

export function MoveForm({
  group,
  onClose,
}: {
  group: OwnGroup
  onClose: () => void
}) {
  const [home, setHome] = useState(emptyHome)
  const [missing, setMissing] = useState(false)
  const move = useGroupChange(moveGroup)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (move.isPending) return
    if (isMissing(home)) return setMissing(true)
    move.mutate(
      { id: group.id, version: group.version, ...toHome(home) },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Cambiar la casa"
      className="max-w-xl space-y-5"
    >
      {group.hostAgreed && (
        <p>La dirección anterior se borra en este momento.</p>
      )}
      <HomeFields
        value={home}
        onChange={(value) => {
          setHome(value)
          setMissing(false)
          move.reset()
        }}
      />
      <FormResult
        error={
          missing
            ? new Error(
                home.own
                  ? "Escribe tu dirección."
                  : "Escribe el código de esa persona."
              )
            : move.error
        }
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={move.isPending}>
          {move.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
