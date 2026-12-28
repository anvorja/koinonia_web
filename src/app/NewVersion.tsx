import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useNewVersion } from "@/hooks/useNewVersion"

/** It never reloads by itself: someone may be writing. */
export function NewVersion() {
  const available = useNewVersion()
  return (
    <div role="status" className="sticky top-3 z-10">
      {available && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-panel border bg-secondary px-5 py-4 text-secondary-foreground">
          <p className="max-w-prose">
            <span className="font-semibold">Hay una versión nueva.</span> Si
            estás escribiendo algo, guárdalo antes de actualizar.
          </p>
          <Button onClick={() => window.location.reload()}>
            <RefreshCw aria-hidden />
            Actualizar la página
          </Button>
        </div>
      )}
    </div>
  )
}
