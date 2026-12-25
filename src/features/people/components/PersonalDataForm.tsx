import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledTextarea } from "@/components/ui/labeled"
import type { PersonalData } from "@/features/people/api/people"
import { useSaveOwnData } from "@/features/people/hooks/usePeopleData"
import { today } from "@/lib/dates"

export function PersonalDataForm({ saved }: { saved: PersonalData | null }) {
  const [data, setData] = useState({
    phone: saved?.phone ?? "",
    neighborhood: saved?.neighborhood ?? "",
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
      save.mutate({ ...data, birthDate: data.birthDate || null })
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
      <LabeledInput
        label="Barrio"
        maxLength={80}
        autoComplete="off"
        help="Solo el barrio, sin la dirección."
        {...field("neighborhood")}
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
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? "Guardando…" : "Guardar mis datos"}
      </Button>
      <FormResult error={save.error} done={save.isSuccess && "Guardado"} />
    </form>
  )
}
