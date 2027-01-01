import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import type { Backups } from "@/features/backups/api/backups"
import {
  useAskApp,
  useCancelRequest,
} from "@/features/backups/hooks/useBackups"
import { formatTime } from "@/lib/dates"

/** The other way: the code and the fingerprint go in the phone, and the copy comes here. */
export function AskApp({ request }: { request: Backups["request"] }) {
  const ask = useAskApp()
  const cancel = useCancelRequest()
  if (!request) {
    return (
      <div className="space-y-4">
        <p>
          Tu celular confirma el código y la huella. Aquí aparece un número que
          escribes en la app.
        </p>
        <FormResult error={ask.error} />
        <Button
          variant="outline"
          disabled={ask.isPending}
          onClick={() => ask.mutate()}
        >
          {ask.isPending ? "Pidiendo…" : "Confirmar con la app"}
        </Button>
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <p>
        En la app, abre «Administración», «Respaldo», y escribe este número:
      </p>
      <p
        role="status"
        aria-label={`Número ${[...request.number].join(" ")}`}
        className="text-4xl font-bold tracking-[0.2em] tabular-nums"
      >
        {request.number}
      </p>
      <p className="text-muted-foreground">
        Vence a las {formatTime(request.until)} No se lo digas a nadie: solo
        sirve para esta ventana.
      </p>
      <FormResult error={cancel.error} />
      <Button
        variant="outline"
        disabled={cancel.isPending}
        onClick={() => cancel.mutate()}
      >
        Cancelar
      </Button>
    </div>
  )
}
