import { cn } from "cn"
import { useState } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { fieldClass } from "@/components/ui/field"
import { setOfficeHours } from "@/features/publishing/api/church"
import type { Day, OfficeHour } from "@/features/publishing/api/church"
import { useChurchChange } from "@/features/publishing/hooks/usePublishing"

const days: [Day, string][] = [
  ["MONDAY", "Lunes"],
  ["TUESDAY", "Martes"],
  ["WEDNESDAY", "Miércoles"],
  ["THURSDAY", "Jueves"],
  ["FRIDAY", "Viernes"],
  ["SATURDAY", "Sábado"],
  ["SUNDAY", "Domingo"],
]

/** The ones that usually are as Monday. */
const workdays: Day[] = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"]

/** What most offices do, so there is less to write. */
const usual = [
  { opens: "08:00", closes: "12:00" },
  { opens: "14:00", closes: "17:00" },
]

/** The server answers with seconds when there are any, and the field takes only minutes. */
const minutes = (hour: OfficeHour) => ({
  ...hour,
  opens: hour.opens.slice(0, 5),
  closes: hour.closes.slice(0, 5),
})

export function OfficeHoursForm({ saved }: { saved: OfficeHour[] }) {
  const [hours, setHours] = useState(() => saved.map(minutes))
  const save = useChurchChange(setOfficeHours)
  const change = (changed: OfficeHour[]) => {
    setHours(changed)
    save.reset()
  }
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (!save.isPending) save.mutate(hours)
      }}
    >
      <ul className="divide-y panel px-5">
        {days.map(([day, name]) => {
          const own = hours.filter((hour) => hour.day === day)
          return (
            <li
              key={day}
              className="grid grid-cols-1 gap-x-6 gap-y-3 py-3 sm:grid-cols-[9rem_1fr]"
            >
              <Check
                label={name}
                checked={own.length > 0}
                onChange={(attends) =>
                  change(
                    attends
                      ? [...hours, { day, ...usual[0] }]
                      : hours.filter((hour) => hour.day !== day)
                  )
                }
              />
              {own.length === 0 ? (
                <p className="self-center text-muted-foreground">No atiende</p>
              ) : (
                <div className="space-y-3">
                  {own.map((hour, index) => {
                    const field = (
                      name: "opens" | "closes",
                      label: string
                    ) => ({
                      type: "time",
                      value: hour[name],
                      "aria-label": label,
                      className: cn(
                        fieldClass,
                        "min-w-0 flex-1 px-1.5 sm:w-36 sm:flex-none sm:px-3"
                      ),
                      onChange: (event: { target: { value: string } }) =>
                        change(
                          hours.map((each) =>
                            each === hour
                              ? { ...each, [name]: event.target.value }
                              : each
                          )
                        ),
                    })
                    const which = own.length > 1 ? `, jornada ${index + 1}` : ""
                    return (
                      <div
                        key={index}
                        className="flex flex-wrap items-center gap-3"
                      >
                        <div className="flex w-full items-center gap-2 sm:w-auto">
                          <input {...field("opens", `${name} desde${which}`)} />
                          <span>a</span>
                          <input
                            {...field("closes", `${name} hasta${which}`)}
                          />
                        </div>
                        {own.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            aria-label={`Quitar ${name}${which}`}
                            onClick={() =>
                              change(hours.filter((each) => each !== hour))
                            }
                          >
                            Quitar
                          </Button>
                        )}
                      </div>
                    )
                  })}
                  {day === "MONDAY" && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        change([
                          ...hours.filter(({ day }) => !workdays.includes(day)),
                          ...workdays.flatMap((day) =>
                            own.map((hour) => ({ ...hour, day }))
                          ),
                        ])
                      }
                    >
                      Copiar de martes a viernes
                    </Button>
                  )}
                  {own.length < usual.length && (
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Agregar otra jornada el ${name.toLowerCase()}`}
                      onClick={() => change([...hours, { day, ...usual[1] }])}
                    >
                      Agregar otra jornada
                    </Button>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <FormResult
        error={save.error}
        done={
          save.isSuccess && "Horario publicado. Ya lo ven todas las personas."
        }
      />
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? "Guardando…" : "Guardar el horario"}
      </Button>
    </form>
  )
}
