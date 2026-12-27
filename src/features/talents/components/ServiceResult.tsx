import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { sayResult } from "@/features/talents/api/contacts"
import type { Contact } from "@/features/talents/api/contacts"
import { useContactChange } from "@/features/talents/hooks/useContacts"

const options = [
  [true, "Sí se hizo"],
  [false, "No se hizo"],
] as const

/** Optional, and only for the two of them: it never becomes a score. */
export function ServiceResult({
  contact,
  name,
}: {
  contact: Contact
  name: string
}) {
  const say = useContactChange(sayResult)
  const label = `¿Se hizo lo que acordaste con ${name}?`
  return (
    <div role="group" aria-label={label} className="space-y-3">
      <div className="max-w-prose space-y-1">
        <p className="font-medium">¿Se hizo lo que acordaron?</p>
        <p className="text-muted-foreground">
          Es opcional y solo lo ven ustedes dos.
          {typeof contact.otherDone === "boolean" &&
            ` ${name} dice que ${contact.otherDone ? "sí" : "no"} se hizo.`}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {options.map(([done, text]) => (
          <Button
            key={text}
            variant={contact.done === done ? "secondary" : "outline"}
            aria-pressed={contact.done === done}
            disabled={say.isPending}
            onClick={() =>
              say.mutate({
                id: contact.id,
                // The same one again takes it back.
                done: contact.done === done ? null : done,
              })
            }
          >
            {text}
          </Button>
        ))}
      </div>
      <FormResult error={say.error} />
    </div>
  )
}
