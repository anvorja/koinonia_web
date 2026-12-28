import { Link } from "react-router"
import { QueryState } from "@/components/QueryState"
import { useLiveWaiting } from "@/features/verification/hooks/useDeclarations"
import { dayOf, formatDate } from "@/lib/dates"

export function WaitingList({ limit }: { limit?: number }) {
  const waiting = useLiveWaiting()
  return (
    <QueryState query={waiting} empty="Nadie espera una verificación.">
      {(items) => (
        <ul className="divide-y rounded-2xl bg-card px-5">
          {items.slice(0, limit).map((each) => (
            <li key={each.accountId}>
              <Link
                to={`/administracion/verificaciones/${each.accountId}`}
                className="group flex min-h-12 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-lg py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="font-semibold break-words underline-offset-4 group-hover:underline">
                  {each.legalName}
                </span>
                <span className="text-muted-foreground">
                  Código {each.code}, desde el {formatDate(dayOf(each.sentAt))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </QueryState>
  )
}
