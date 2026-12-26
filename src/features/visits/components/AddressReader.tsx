import { useMutation } from "@tanstack/react-query"
import { Phone } from "lucide-react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import type { Address } from "@/features/visits/api/visits"

/** Each reading is recorded, so it happens only when asked for. The address is not kept anywhere. */
export function AddressReader({ read }: { read: () => Promise<Address> }) {
  const reading = useMutation({ mutationFn: read, gcTime: 0 })
  if (!reading.data) {
    return (
      <div className="space-y-2">
        <Button
          variant="outline"
          disabled={reading.isPending}
          onClick={() => reading.mutate()}
        >
          {reading.isPending ? "Abriendo…" : "Ver la dirección"}
        </Button>
        <FormResult error={reading.error} />
      </div>
    )
  }
  const { address, phone } = reading.data
  return (
    <div className="space-y-1" role="status">
      <p className="text-lg font-semibold break-words">
        {address ?? "Ya no tiene una dirección escrita."}
      </p>
      {phone ? (
        <a
          href={`tel:${phone}`}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg font-semibold text-secondary-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Phone aria-hidden className="size-5" />
          {phone}
        </a>
      ) : (
        <p className="text-muted-foreground">
          No ha autorizado que la llamen por teléfono.
        </p>
      )}
    </div>
  )
}
