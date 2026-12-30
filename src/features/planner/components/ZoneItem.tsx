import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { callForHomes } from "@/features/planner/api/planner"
import type { Zone } from "@/features/planner/api/planner"
import { usePlannerChange } from "@/features/planner/hooks/usePlanner"

/** Where people wait and no home works. It is told as a neighbourhood. */
export function ZoneItem({ zone, decides }: { zone: Zone; decides: boolean }) {
  const call = usePlannerChange(callForHomes)
  const { area, people, homes, close } = zone
  return (
    <li className="space-y-3 py-5">
      <h3 className="text-lg font-semibold break-words">
        {area ?? "Fuera de Cali"}
      </h3>
      <p className="max-w-prose">
        {people} personas esperan por aquí. {homes === 1 ? "Hace" : "Hacen"}{" "}
        falta {homes === 1 ? "una casa" : `${homes} casas`} más.
      </p>
      {close > 0 && (
        <p className="max-w-prose text-muted-foreground">
          {close === 1
            ? "Hay una casa ofrecida cerca, pero ese día no puede o ya no tiene lugar."
            : `Hay ${close} casas ofrecidas cerca, pero ese día no pueden o ya no tienen lugar.`}{" "}
          Prueba otro día.
        </p>
      )}
      {decides && area && !call.isSuccess && (
        <Button
          variant="outline"
          disabled={call.isPending}
          onClick={() => call.mutate(area)}
        >
          {call.isPending ? "Publicando…" : "Invitar a ofrecer casas"}
        </Button>
      )}
      <FormResult
        error={call.error}
        done={
          call.isSuccess &&
          "Les avisamos a los adultos que no han ofrecido su casa. Queda 30 días en «Grupos en hogares» y no nombra a nadie."
        }
      />
    </li>
  )
}
