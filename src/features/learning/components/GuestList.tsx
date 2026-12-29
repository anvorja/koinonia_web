import { ErrorNotice } from "@/components/QueryState"
import { useGuests } from "@/features/learning/hooks/useLearning"

export function GuestList({
  id,
  byOffice = false,
}: {
  id: string
  byOffice?: boolean
}) {
  const { data, error, refetch } = useGuests(id, byOffice)
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  if (data.length === 0) return <p>Todavía no hay inscritos.</p>
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {data.map((guest) => (
          <li key={guest.id} className="break-words">
            {guest.minor
              ? `${guest.minorName ?? "Menor de edad"}, con ${guest.adult}`
              : guest.adult}
            {guest.waiting && (
              <span className="text-muted-foreground"> (en espera)</span>
            )}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground">
        Queda registro de quién abre esta lista. No la compartas.
      </p>
    </div>
  )
}
