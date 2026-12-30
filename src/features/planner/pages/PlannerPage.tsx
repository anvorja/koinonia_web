import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { Calls } from "@/features/planner/components/Calls"
import { PlanForm } from "@/features/planner/components/PlanForm"
import { PlanResult } from "@/features/planner/components/PlanResult"
import { PlannerAdjust } from "@/features/planner/components/PlannerAdjust"
import type { Search, Slot } from "@/features/planner/api/planner"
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
  const [search, setSearch] = useState<Search>({
    goal: "NEW_GROUP",
    day: "FRIDAY",
    time: "19:00",
    rhythm: "EVERY_WEEK",
  })
  const asked = plan.variables
  const again = (slot: Slot) => {
    const next = { ...search, ...slot }
    setSearch(next)
    plan.mutate(next)
  }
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
        search={search}
        onChange={setSearch}
        onPlan={() => plan.mutate(search)}
      />
      <div aria-live="polite">
        {plan.data && asked && (
          <PlanResult
            key={plan.submittedAt}
            plan={plan.data}
            slot={{ day: asked.day, time: asked.time, rhythm: asked.rhythm }}
            searchedZones={asked.goal === "GAPS"}
            onTry={again}
          />
        )}
      </div>
      <Calls decides={!technical} />
      {technical && <PlannerAdjust />}
    </div>
  )
}
