import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { whatsAppHelp } from "@/components/WhatsAppGroup"
import { linkGroupChat } from "@/features/groups/api/groups"
import type { OwnGroup } from "@/features/groups/api/groups"
import { useGroupChange } from "@/features/groups/hooks/useGroups"

export function ChatForm({
  group,
  onClose,
}: {
  group: OwnGroup
  onClose: () => void
}) {
  const [link, setLink] = useState(group.chat ?? "")
  const save = useGroupChange(linkGroupChat)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    save.mutate({ id: group.id, link }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-4">
      <LabeledInput
        label="Enlace del grupo de WhatsApp"
        type="url"
        inputMode="url"
        autoFocus
        autoComplete="off"
        maxLength={300}
        value={link}
        help={`${whatsAppHelp} Déjalo vacío para quitarlo.`}
        onChange={(event) => {
          setLink(event.target.value)
          save.reset()
        }}
      />
      <FormResult error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
