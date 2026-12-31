import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ReasonForm } from "@/features/sharing/components/ReasonForm"
import { useWatching } from "@/hooks/useWatching"

/** For who runs the platform: what should not be there goes away, and its owner reads why. */
export function TakeDown({
  name,
  help,
  change,
  onSend,
}: {
  name: string
  help: string
  change: { isPending: boolean; error: Error | null; reset: () => void }
  onSend: (reason: string) => void
}) {
  const [writing, setWriting] = useState(false)
  if (!useWatching()) return null
  return writing ? (
    <ReasonForm
      maxLength={300}
      label="Por qué lo quitas"
      help={help}
      action="Quitar"
      change={change}
      onSend={onSend}
      onClose={() => setWriting(false)}
    />
  ) : (
    <Button
      variant="outline"
      aria-label={`Quitar: ${name}`}
      onClick={() => setWriting(true)}
    >
      Quitar
    </Button>
  )
}
