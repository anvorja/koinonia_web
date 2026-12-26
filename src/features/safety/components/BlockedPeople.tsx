import { FormResult } from "@/components/FormResult"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { unblockPerson } from "@/features/safety/api/safety"
import type { Blocked } from "@/features/safety/api/safety"
import { useBlocked, useSafetyChange } from "@/features/safety/hooks/useSafety"

export function BlockedPeople() {
  return (
    <QueryState query={useBlocked()} empty="No has bloqueado a nadie.">
      {(people) => (
        <ul className="max-w-2xl divide-y rounded-2xl bg-card px-5">
          {people.map((person) => (
            <Item key={person.accountId} person={person} />
          ))}
        </ul>
      )}
    </QueryState>
  )
}

function Item({ person }: { person: Blocked }) {
  const unblock = useSafetyChange(unblockPerson)
  const name = person.displayName ?? "Sin nombre"
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <span className="min-w-0 font-medium break-words">{name}</span>
      <Button
        variant="outline"
        aria-label={`Desbloquear a ${name}`}
        disabled={unblock.isPending}
        onClick={() => unblock.mutate(person.accountId)}
      >
        {unblock.isPending ? "Desbloqueando…" : "Desbloquear"}
      </Button>
      <FormResult error={unblock.error} />
    </li>
  )
}
