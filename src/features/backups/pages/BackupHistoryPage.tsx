import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { HistoryCards } from "@/features/backups/components/HistoryCards"
import { HistoryTable } from "@/features/backups/components/HistoryTable"
import { useHistory } from "@/features/backups/hooks/useBackups"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"
import { useIsDesktop } from "@/hooks/useIsDesktop"
import { isTechnical } from "@/lib/people"

export function BackupHistoryPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Historial de respaldos"
        description="Quién copió los datos, cuándo y desde dónde. Nadie puede cambiarlo ni borrarlo, tampoco tú."
      />
      <RoleOnly
        allowed={isTechnical(account) && !account?.secondFactorNeeded}
        denied="Solo el superadministrador ve este historial."
      >
        <History />
      </RoleOnly>
    </div>
  )
}

/** Who did what with the copies, and from where. */
function History() {
  const history = useHistory()
  const desktop = useIsDesktop()
  return (
    <QueryState query={history} empty="Todavía no hay movimientos.">
      {(events) =>
        desktop ? (
          <HistoryTable events={events} />
        ) : (
          <HistoryCards events={events} />
        )
      }
    </QueryState>
  )
}
