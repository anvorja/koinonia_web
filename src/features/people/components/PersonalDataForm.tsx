import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import type { PersonalData } from "@/features/people/api/people"
import { useSaveOwnData } from "@/features/people/hooks/usePeopleData"
import { AreaInput } from "@/features/territory/components/AreaInput"
import { today } from "@/lib/dates"

export function PersonalDataForm({
  saved,
  onSaved,
  onCancel,
}: {
  saved: PersonalData | null
  onSaved: () => void
  onCancel?: () => void
}) {
  const [data, setData] = useState({
    phone: saved?.phone ?? "",
    neighborhood: saved?.neighborhood ?? "",
    address: saved?.address ?? "",
    about: saved?.about ?? "",
    birthDate: saved?.birthDate ?? "",
  })
  const save = useSaveOwnData()
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (event: { target: { value: string } }) => {
      setData({ ...data, [name]: event.target.value })
      save.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!save.isPending)
      save.mutate(
        { ...data, birthDate: data.birthDate || null },
        { onSuccess: onSaved }
      )
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-5">
      <LabeledInput
        label="Teléfono"
        type="tel"
        autoComplete="tel"
        maxLength={25}
        help="Nunca se muestra a la comunidad."
        {...field("phone")}
      />
      <AreaInput
        label="Barrio"
        help="Elígelo de la lista si aparece. Solo el barrio, sin la dirección."
        {...field("neighborhood")}
      />
      <LabeledInput
        label="Dirección"
        maxLength={160}
        autoComplete="street-address"
        help="Solo para que la iglesia pueda visitarte. La comunidad nunca la ve."
        {...field("address")}
      />
      <LabeledInput
        label="Fecha de nacimiento"
        type="date"
        max={today()}
        autoComplete="bday"
        help="Sirve para confirmar que eres mayor de edad. Nunca se muestra."
        {...field("birthDate")}
      />
      <LabeledTextarea
        label="Sobre ti"
        maxLength={300}
        help="Una presentación corta. No pongas aquí teléfonos ni direcciones."
        {...field("about")}
      />
      <FormResult error={save.error} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar mis datos"}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={save.isPending}
            onClick={onCancel}
          >
            Volver
          </Button>
        )}
      </div>
    </form>
  )
}
