import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { useFamilyChange } from "@/features/family/hooks/useFamily"

/** Something another person asked, waiting for an answer. */
export function YesOrNo({
  id,
  about,
  yes,
  answer,
}: {
  id: string
  about: string
  yes: string
  answer: (input: { id: string; accepted: boolean }) => Promise<null>
}) {
  const send = useFamilyChange(answer)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button
          disabled={send.isPending}
          aria-label={`${yes}: ${about}`}
          onClick={() => send.mutate({ id, accepted: true })}
        >
          {yes}
        </Button>
        <Button
          variant="outline"
          disabled={send.isPending}
          aria-label={`No aceptar: ${about}`}
          onClick={() => send.mutate({ id, accepted: false })}
        >
          No aceptar
        </Button>
      </div>
      <FormResult error={send.error} />
    </div>
  )
}
