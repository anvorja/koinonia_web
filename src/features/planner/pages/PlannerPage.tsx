import { PageHeader } from "@/components/PageHeader"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { Calls } from "@/features/planner/components/Calls"
import { PlanForm } from "@/features/planner/components/PlanForm"
import { PlanResult } from "@/features/planner/components/PlanResult"
import { PlannerAdjust } from "@/features/planner/components/PlannerAdjust"
import { usePlan } from "@/features/planner/hooks/usePlanner"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

export function PlannerPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Planificar grupos"
        description="Sugiere dónde reunirse con las casas que la gente ofreció. Ves cantidades, nunca quién espera. Siempre decide una persona."
      />
      <RoleOnly
        allowed={account?.approvesGroups}
        denied="Tu cuenta no planifica grupos."
      >
        <Planning technical={isTechnical(account)} />
      </RoleOnly>
    </div>
  )
}

function Planning({ technical }: { technical: boolean }) {
  const plan = usePlan()
  const search = plan.variables
  return (
    <div className="space-y-10">
      {technical && (
        <p className="max-w-prose">
          Puedes buscar y ajustar. Preparar un grupo le corresponde a un pastor.
        </p>
      )}
      <PlanForm
        pending={plan.isPending}
        error={plan.error}
        onPlan={(next) => plan.mutate(next)}
      />
      <div aria-live="polite">
        {plan.data && search && (
          <PlanResult
            key={plan.submittedAt}
            plan={plan.data}
            slot={{ day: search.day, time: search.time, rhythm: search.rhythm }}
            searchedZones={search.goal === "GAPS"}
          />
        )}
      </div>
      <Calls decides={!technical} />
      {technical && <PlannerAdjust />}
    </div>
  )
}
