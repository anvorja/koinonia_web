import { AccountCode } from "@/components/AccountCode"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import type { Family } from "@/features/family/api/family"
import { FamilyNeeds } from "@/features/family/components/FamilyNeeds"
import { Household } from "@/features/family/components/Household"
import { OwnMinors } from "@/features/family/components/OwnMinors"
import { PastFamily } from "@/features/family/components/PastFamily"
import { Relatives } from "@/features/family/components/Relatives"
import { useFamily } from "@/features/family/hooks/useFamily"
import { useAuth } from "@/hooks/useAuth"

export function FamilyPage() {
  const family = useFamily()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Familia y hogar"
        description="Tus familiares, con quién vives y los menores que representas."
      />
      {family.data ? (
        <Parts family={family.data} />
      ) : family.error ? (
        <ErrorNotice
          error={family.error}
          onRetry={() => void family.refetch()}
        />
      ) : (
        <p role="status">Cargando…</p>
      )}
    </div>
  )
}

function Parts({ family }: { family: Family }) {
  const { account } = useAuth()
  const { needs, relatives, home, invitations, minors, past } = family
  const ready = needs === null
  return (
    <div className="space-y-12">
      {needs ? (
        <FamilyNeeds need={needs} />
      ) : (
        <p className="max-w-prose">
          Tu código es{" "}
          <strong>{account && <AccountCode code={account.code} />}</strong>{" "}
          Dáselo solo a quien quieras que te agregue.
        </p>
      )}
      {(ready || relatives.length > 0) && (
        <Relatives relatives={relatives} ready={ready} />
      )}
      {(ready || home || invitations.length > 0) && (
        <Household family={family} />
      )}
      {(ready || minors.length > 0) && (
        <OwnMinors minors={minors} ready={ready} />
      )}
      {past.length > 0 && <PastFamily past={past} />}
    </div>
  )
}
