import { useId } from "react"
import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import type { useAcceptInvitation } from "@/features/invitations/hooks/useInvitations"

export function AcceptInvitationForm({
  code,
  onCodeChange,
  accept,
}: {
  code: string
  onCodeChange: (code: string) => void
  accept: ReturnType<typeof useAcceptInvitation>
}) {
  const id = useId()
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!accept.isPending) accept.mutate(code)
  }
  return (
    <form onSubmit={save} noValidate className="max-w-md space-y-3">
      <label htmlFor={id} className="block font-medium">
        Código de invitación
      </label>
      <input
        id={id}
        value={code}
        maxLength={60}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        enterKeyHint="done"
        aria-invalid={accept.isError}
        aria-describedby={`${id}-help`}
        onChange={(event) => {
          onCodeChange(event.target.value)
          accept.reset()
        }}
        className={fieldClass}
      />
      <p
        id={`${id}-help`}
        role={accept.error ? "alert" : undefined}
        className={accept.error ? "text-destructive" : "text-muted-foreground"}
      >
        {accept.error?.message ??
          "Tiene 16 letras y números. Los guiones son opcionales."}
      </p>
      <Button type="submit" disabled={accept.isPending}>
        {accept.isPending ? "Revisando…" : "Usar invitación"}
      </Button>
    </form>
  )
}
