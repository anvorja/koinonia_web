import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatTime } from "@/lib/dates"

/** For what is read again by itself: says when it was, and does it now. */
export function Refresh({
  children,
  query: { dataUpdatedAt, isFetching, refetch },
}: {
  children: string
  query: {
    dataUpdatedAt: number
    isFetching: boolean
    refetch: () => Promise<unknown>
  }
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <p className="text-muted-foreground">
        {children}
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
