import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { tellSeekers } from "@/features/planner/api/planner"
import type { GroupPlan, Option, Slot } from "@/features/planner/api/planner"
import { HomeChoice } from "@/features/planner/components/HomeChoice"
import { ZoneItem } from "@/features/planner/components/ZoneItem"
import { usePlannerChange } from "@/features/planner/hooks/usePlanner"

const count = (people: number | null, minimum: number) =>
  people === null ? `menos de ${minimum}` : String(people)

export function PlanResult({
  plan,
  slot,
  searchedZones,
}: {
  plan: GroupPlan
  slot: Slot
  /** It was asked where homes are missing. */
  searchedZones: boolean
}) {
  const { options, zones, decides, minimum } = plan
  return (
    <section aria-label="Resultado" className="max-w-3xl space-y-8">
      <p className="max-w-prose">
        Esperan un grupo: <strong>{count(plan.waiting, minimum)}</strong>. Casas
        aprobadas: <strong>{plan.offered}</strong>, y{" "}
        <strong>{plan.fit}</strong> sirven para ese día y hora.
        {plan.unplaced !== 0 &&
          ` De ${count(plan.unplaced, minimum)} no sabemos el barrio, y por eso no están aquí.`}
      </p>
      {!searchedZones && options.length === 0 && (
        <p className="panel px-5 py-6">
          Con las casas de ese día no se completa un grupo. Prueba otro día u
          otra hora, o mira dónde faltan casas.
        </p>
      )}
      {options.length > 0 && (
        <Options
          options={options}
          slot={slot}
          decides={decides}
          minimum={minimum}
        />
      )}
      {(zones.length > 0 || searchedZones) && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Dónde faltan casas</h2>
          {zones.length === 0 ? (
            <p className="max-w-prose">
              No hay un barrio con varias personas sin lugar.
            </p>
          ) : (
            <ul className="divide-y panel px-5">
              {zones.map((zone, index) => (
                <ZoneItem key={index} zone={zone} decides={decides} />
              ))}
            </ul>
          )}
          {plan.scattered !== 0 && (
            <p className="max-w-prose text-muted-foreground">
              Además, {count(plan.scattered, minimum)} viven lejos unas de otras
              y no completan un grupo.
            </p>
          )}
        </section>
      )}
    </section>
  )
}

function Options({
  options,
  slot,
  decides,
  minimum,
}: {
  options: Option[]
  slot: Slot
  decides: boolean
  minimum: number
}) {
  const [shown, setShown] = useState(0)
  const option = options[shown]
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">
        {options.length === 1 ? "La opción que encontramos" : "Opciones"}
      </h2>
      {options.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {options.map(({ title }, index) => (
            <Button
              key={title}
              variant={index === shown ? "default" : "outline"}
              aria-pressed={index === shown}
              onClick={() => setShown(index)}
            >
              {title}
            </Button>
          ))}
        </div>
      )}
      <p className="max-w-prose">
        Tendrían lugar {count(option.seated, minimum)} personas.
        {option.pending !== 0 &&
          ` Quedarían esperando ${count(option.pending, minimum)}.`}
      </p>
      {option.homes.length > 0 && (
        <ul className="divide-y panel px-5">
          {option.homes.map((home) => (
            <HomeChoice
              key={home.offerId}
              home={home}
              slot={slot}
              decides={decides}
            />
          ))}
        </ul>
      )}
      {option.groups.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold">Grupos que ya existen y tienen cupo</h3>
          <ul className="divide-y panel px-5">
            {option.groups.map((group) => (
              <Going
                key={group.id}
                group={group}
                decides={decides}
                minimum={minimum}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Going({
  group,
  decides,
  minimum,
}: {
  group: Option["groups"][number]
  decides: boolean
  minimum: number
}) {
  const tell = usePlannerChange(tellSeekers)
  const told = tell.data?.people
  return (
    <li className="space-y-3 py-5">
      <p className="font-medium break-words">{group.name}</p>
      <p>Podrían entrar {count(group.people, minimum)} personas.</p>
      {decides && !tell.isSuccess && (
        <Button
          variant="outline"
          disabled={tell.isPending}
          onClick={() => tell.mutate(group.id)}
        >
          {tell.isPending ? "Avisando…" : "Avisar a quienes esperan cerca"}
        </Button>
      )}
      <FormResult
        error={tell.error}
        done={
          tell.isSuccess &&
          (told === 0
            ? "Ya les habíamos avisado hace poco."
            : "Les avisamos. Cada persona decide si pide ingreso.")
        }
      />
    </li>
  )
}
