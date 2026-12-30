import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import type { Day } from "@/features/groups/api/groups"
import { offerHome } from "@/features/groups/api/homes"
import type { HomeOffer, HomeTerms } from "@/features/groups/api/homes"
import {
  accessLabels,
  availabilityLabels,
  frequencyLabels,
} from "@/features/groups/homeLabels"
import { useGroupChange } from "@/features/groups/hooks/useGroups"
import { dayLabels } from "@/features/groups/labels"

type Draft = Omit<HomeTerms, "availability" | "access" | "capacity"> & {
  availability: HomeTerms["availability"] | "NOT_NOW" | ""
  access: HomeTerms["access"] | ""
  capacity: string
}

const empty: Draft = {
  availability: "",
  capacity: "10",
  days: [],
  from: "",
  until: "",
  frequency: "ONCE_A_MONTH",
  restWeek: false,
  children: true,
  parking: false,
  access: "",
  firstDay: null,
  lastDay: null,
}

const weekdays = Object.keys(dayLabels) as Day[]

/** @param offer the one that changes; without it, a new one */
export function OfferHomeForm({
  offer,
  onClose,
}: {
  offer: HomeOffer | null
  onClose?: () => void
}) {
  const [draft, setDraft] = useState<Draft>(() =>
    offer ? { ...offer, capacity: String(offer.capacity) } : empty
  )
  const [agree, setAgree] = useState(offer !== null)
  const [problem, setProblem] = useState<string | null>(null)
  const save = useGroupChange(offerHome)
  const edit = (change: Partial<Draft>) => {
    setDraft({ ...draft, ...change })
    setProblem(null)
    save.reset()
  }
  const { availability, access, days } = draft
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending || availability === "NOT_NOW") return
    if (!availability) return setProblem("Elige cuándo puedes.")
    if (days.length === 0) return setProblem("Elige al menos un día.")
    if (!draft.from || !draft.until) {
      return setProblem("Escribe desde qué hora y hasta qué hora.")
    }
    if (!access) return setProblem("Elige cómo se entra a tu casa.")
    if (!agree) {
      return setProblem(
        "Confirma que los demás adultos de tu casa están de acuerdo."
      )
    }
    save.mutate(
      {
        availability,
        capacity: Number(draft.capacity),
        days,
        from: draft.from,
        until: draft.until,
        frequency: draft.frequency,
        restWeek: draft.restWeek,
        children: draft.children,
        parking: draft.parking,
        access,
        firstDay: draft.firstDay,
        lastDay: draft.lastDay,
        othersAgree: agree,
        version: offer?.version ?? null,
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Ofrecer mi casa"
      className="max-w-xl space-y-6"
    >
      <LabeledSelect
        label="¿Quieres ofrecer tu casa?"
        value={availability}
        onChange={(event) =>
          edit({ availability: event.target.value as Draft["availability"] })
        }
      >
        <option value="" disabled>
          Elige una opción
        </option>
        {Object.entries(availabilityLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
        {!offer && <option value="NOT_NOW">Por ahora no</option>}
      </LabeledSelect>
      {availability === "NOT_NOW" ? (
        <p role="status" className="max-w-prose">
          Está bien. No guardamos nada ni te lo volvemos a preguntar. Si algún
          día quieres, esta página sigue aquí.
        </p>
      ) : (
        <>
          {availability === "DATES" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <LabeledInput
                label="Desde el día"
                type="date"
                value={draft.firstDay ?? ""}
                onChange={(event) =>
                  edit({ firstDay: event.target.value || null })
                }
              />
              <LabeledInput
                label="Hasta el día"
                type="date"
                value={draft.lastDay ?? ""}
                onChange={(event) =>
                  edit({ lastDay: event.target.value || null })
                }
              />
            </div>
          )}
          <LabeledInput
            label="¿Cuántas personas caben?"
            type="number"
            inputMode="numeric"
            min={2}
            max={50}
            value={draft.capacity}
            onChange={(event) => edit({ capacity: event.target.value })}
          />
          <fieldset>
            <legend className="font-medium">¿Qué días?</legend>
            <div className="mt-1 grid grid-cols-2 gap-x-5 sm:grid-cols-4">
              {weekdays.map((day) => (
                <Check
                  key={day}
                  label={dayLabels[day]}
                  checked={days.includes(day)}
                  onChange={(checked) =>
                    edit({
                      days: weekdays.filter((each) =>
                        each === day ? checked : days.includes(each)
                      ),
                    })
                  }
                />
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <LabeledInput
              label="Desde las"
              type="time"
              value={draft.from}
              onChange={(event) => edit({ from: event.target.value })}
            />
            <LabeledInput
              label="Hasta las"
              type="time"
              value={draft.until}
              onChange={(event) => edit({ until: event.target.value })}
            />
          </div>
          <LabeledSelect
            label="¿Cada cuánto?"
            value={draft.frequency}
            onChange={(event) =>
              edit({ frequency: event.target.value as Draft["frequency"] })
            }
          >
            {Object.entries(frequencyLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </LabeledSelect>
          <LabeledSelect
            label="¿Cómo se entra a tu casa?"
            value={access}
            onChange={(event) =>
              edit({ access: event.target.value as Draft["access"] })
            }
          >
            <option value="" disabled>
              Elige una opción
            </option>
            {Object.entries(accessLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </LabeledSelect>
          <div className="space-y-1">
            <Check
              label="Nunca dos semanas seguidas"
              checked={draft.restWeek}
              onChange={(restWeek) => edit({ restWeek })}
            />
            <Check
              label="Recibo niños"
              checked={draft.children}
              onChange={(children) => edit({ children })}
            />
            <Check
              label="Hay dónde parquear"
              checked={draft.parking}
              onChange={(parking) => edit({ parking })}
            />
          </div>
          <Check
            label="Los demás adultos de mi casa están de acuerdo"
            help="Si vives solo, márcalo también."
            checked={agree}
            onChange={(checked) => {
              setAgree(checked)
              setProblem(null)
            }}
          />
          <FormResult error={problem ? new Error(problem) : save.error} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending
                ? "Guardando…"
                : offer
                  ? "Guardar"
                  : "Ofrecer mi casa"}
            </Button>
            {onClose && (
              <Button type="button" variant="outline" onClick={onClose}>
                Volver
              </Button>
            )}
          </div>
        </>
      )}
    </form>
  )
}
