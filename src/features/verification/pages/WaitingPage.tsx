import { RefreshCw } from "lucide-react"
import { PageHeader } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { OfficeOnly } from "@/features/records/components/OfficeOnly"
import { WaitingList } from "@/features/verification/components/WaitingList"
import { useLiveWaiting } from "@/features/verification/hooks/useDeclarations"
import { formatTime } from "@/lib/dates"

export function WaitingPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Verificaciones"
        description="Personas que se registraron por su cuenta y esperan que la iglesia las confirme. Quien envió primero va primero."
      />
      <OfficeOnly>
        <div className="space-y-4">
          <Refresh />
          <WaitingList />
        </div>
      </OfficeOnly>
    </div>
  )
}

function Refresh() {
  const { dataUpdatedAt, isFetching, refetch } = useLiveWaiting()
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <p className="text-muted-foreground">
        La lista se actualiza sola.
        {dataUpdatedAt > 0 &&
          ` Última vez: ${formatTime(new Date(dataUpdatedAt).toISOString())}`}
      </p>
      <Button
        variant="outline"
        aria-disabled={isFetching}
        onClick={() => {
          if (!isFetching) void refetch()
        }}
      >
        <RefreshCw
          aria-hidden
          className={isFetching ? "motion-safe:animate-spin" : undefined}
        />
        Actualizar
      </Button>
    </div>
  )
}
