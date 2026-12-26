import { useState } from "react"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { OwnPrayerItem } from "@/features/prayer/components/OwnPrayerItem"
import { PrayerForm } from "@/features/prayer/components/PrayerForm"
import { useOwnPrayers } from "@/features/prayer/hooks/usePrayers"

export function OwnPrayersPage() {
  const [writing, setWriting] = useState(false)
  return (
    <div className="space-y-8">
      <PageHeader
        title="Tus peticiones"
        description="Tú decides quién las lee, y puedes borrarlas cuando quieras."
      />
      {writing ? (
        <PrayerForm onClose={() => setWriting(false)} />
      ) : (
        <Button onClick={() => setWriting(true)}>Escribir una petición</Button>
      )}
      <QueryState
        query={useOwnPrayers()}
        empty="Todavía no has escrito ninguna."
      >
        {(prayers) => (
          <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
            {prayers.map((prayer) => (
              <OwnPrayerItem key={prayer.id} prayer={prayer} />
            ))}
          </ul>
        )}
      </QueryState>
      <p className="max-w-prose text-muted-foreground">
        Una petición puede tardar días en leerse. Si alguien está en peligro,
        llama al 123.
      </p>
    </div>
  )
}
