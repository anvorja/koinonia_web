import { LabeledInput } from "@/components/ui/labeled"
import type { GroupHome } from "@/features/groups/api/groups"

export type HomeChoice = GroupHome & { own: boolean }

export const emptyHome: HomeChoice = { own: true, hostCode: "", place: "" }

/** Only what belongs to the chosen option is sent. */
export const toHome = ({ own, hostCode, place }: HomeChoice): GroupHome =>
  own ? { hostCode: "", place } : { hostCode, place: "" }

export const isMissing = ({ own, hostCode, place }: HomeChoice) =>
  !(own ? place : hostCode).trim()

export function HomeFields({
  value,
  onChange,
}: {
  value: HomeChoice
  onChange: (value: HomeChoice) => void
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="font-medium">¿Dónde se reúnen?</legend>
      <div>
        {[true, false].map((own) => (
          <label
            key={String(own)}
            className="flex min-h-12 cursor-pointer items-center gap-3"
          >
            <input
              type="radio"
              name="home"
              checked={value.own === own}
              onChange={() => onChange({ ...value, own })}
              className="size-6 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            {own ? "En mi casa" : "En casa de otra persona"}
          </label>
        ))}
      </div>
      {value.own ? (
        <LabeledInput
          label="Tu dirección"
          maxLength={200}
          autoComplete="street-address"
          value={value.place}
          help="La ven el pastor que aprueba el grupo y quienes entren. Los demás solo ven el barrio."
          onChange={(event) =>
            onChange({ ...value, place: event.target.value })
          }
        />
      ) : (
        <LabeledInput
          label="Código de esa persona"
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          value={value.hostCode}
          help="Está en su «Perfil». Le preguntaremos si quiere, y ella escribe su dirección."
          onChange={(event) =>
            onChange({ ...value, hostCode: event.target.value })
          }
        />
      )}
    </fieldset>
  )
}
