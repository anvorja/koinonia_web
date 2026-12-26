import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { QueryState } from "@/components/QueryState"
import { Check } from "@/components/ui/check"
import { remindPrayers } from "@/features/prayer/api/prayer"
import { SharedPrayerItem } from "@/features/prayer/components/SharedPrayerItem"
import { useBoard, usePrayerChange } from "@/features/prayer/hooks/usePrayers"

export function PrayerBoard() {
  const board = useBoard()
  const [onlySaved, setOnlySaved] = useState(false)
  const remind = usePrayerChange(remindPrayers)
  const prayers = board.data?.prayers.filter(({ saved }) => saved || !onlySaved)
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-4">
        <Check
          label="Ver solo mi lista"
          checked={onlySaved}
          onChange={setOnlySaved}
        />
        <QueryState
          query={{ ...board, data: prayers }}
          empty={
            onlySaved
              ? "Tu lista está vacía. Guarda las peticiones por las que quieres orar."
              : "Ahora no hay peticiones de la comunidad."
          }
        >
          {(items) => (
            <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
              {items.map((prayer) => (
                <SharedPrayerItem key={prayer.id} prayer={prayer} />
              ))}
            </ul>
          )}
        </QueryState>
      </div>
      {board.data && (
        <section className="max-w-prose space-y-3">
          <h2 className="text-xl font-semibold">Tu lista es privada</h2>
          <p>
            Nadie sabe qué guardas, ni quien escribió la petición ni los
            pastores.
          </p>
          <Check
            label="Recordarme los lunes"
            help="Un aviso a la semana, solo si tienes peticiones guardadas."
            checked={remind.isPending ? remind.variables : board.data.reminded}
            onChange={(wanted) => {
              if (!remind.isPending) remind.mutate(wanted)
            }}
          />
          <FormResult error={remind.error} />
        </section>
      )}
    </div>
  )
}
