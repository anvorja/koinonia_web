import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { WaitingPrayerItem } from "@/features/prayer/components/WaitingPrayerItem"
import { useWaitingPrayers } from "@/features/prayer/hooks/usePrayers"
import { useAuth } from "@/hooks/useAuth"

export function ReviewPrayersPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Peticiones de oración"
        description="Antes de publicar una, revisa que no nombre a nadie más ni traiga teléfonos, direcciones o cuentas."
      />
      <RoleOnly
        allowed={account?.reviewsPrayers}
        denied="Tu cuenta no revisa peticiones de oración."
      >
        <Waiting />
      </RoleOnly>
    </div>
  )
}

function Waiting() {
  return (
    <QueryState query={useWaitingPrayers()} empty="No hay peticiones por leer.">
      {(prayers) => (
        <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
          {prayers.map((prayer) => (
            <WaitingPrayerItem
              key={`${prayer.id}-${prayer.version}`}
              prayer={prayer}
            />
          ))}
        </ul>
      )}
    </QueryState>
  )
}
