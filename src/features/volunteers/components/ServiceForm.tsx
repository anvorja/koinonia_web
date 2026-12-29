import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { whatsAppHelp } from "@/components/WhatsAppGroup"
import {
  editService,
  publishService,
} from "@/features/volunteers/api/volunteers"
import type {
  Ministry,
  OrganizedService,
  Risk,
} from "@/features/volunteers/api/volunteers"
import { useVolunteerChange } from "@/features/volunteers/hooks/useVolunteers"
import { delicateRisks, riskLabels } from "@/features/volunteers/labels"
import { today } from "@/lib/dates"

/** The ministry and the kind of task are chosen once: people offered themselves for that. */
export function ServiceForm({
  service,
  ministries,
  onClose,
}: {
  service?: OrganizedService
  ministries: Ministry[]
  onClose: () => void
}) {
  const [data, setData] = useState({
    ministryId: ministries.length === 1 ? ministries[0].id : "",
    risk: "",
    title: service?.title ?? "",
    tasks: service?.tasks ?? "",
    needs: service?.needs ?? "",
    schedule: service?.schedule ?? "",
    place: service?.place ?? "",
    capacity: String(service?.capacity ?? ""),
    until: service?.until ?? "",
    chat: service?.chat ?? "",
  })
  const publish = useVolunteerChange(publishService)
  const edit = useVolunteerChange(editService)
  const pending = publish.isPending || edit.isPending
  const field = (name: keyof typeof data) => ({
    value: data[name],
    onChange: (change: { target: { value: string } }) => {
      setData({ ...data, [name]: change.target.value })
      publish.reset()
      edit.reset()
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    const { ministryId, risk, ...rest } = data
    const draft = { ...rest, capacity: Number(data.capacity) }
    const done = { onSuccess: onClose }
    if (service) {
      edit.mutate({ id: service.id, version: service.version, ...draft }, done)
    } else {
      publish.mutate(
        {
          // Empty when nothing was chosen: the server says what is missing.
          ministryId: (ministryId || null) as string,
          risk: (risk || null) as Risk,
          ...draft,
        },
        done
      )
    }
  }
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={service ? `Cambiar ${service.title}` : "Pedir voluntarios"}
      className="max-w-3xl space-y-5"
    >
      {!service && (
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <LabeledSelect label="Ministerio" {...field("ministryId")}>
            <option value="">Elige uno</option>
            {ministries.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </LabeledSelect>
          <LabeledSelect
            label="¿Es una tarea delicada?"
            help="Si lo es, solo aceptas a quien un pastor autorizó. No se puede cambiar después."
            {...field("risk")}
          >
            <option value="">Elige una</option>
            {(["NONE", ...delicateRisks] as Risk[]).map((risk) => (
              <option key={risk} value={risk}>
                {riskLabels[risk]}
              </option>
            ))}
          </LabeledSelect>
        </div>
      )}
      <LabeledInput
        label="Título"
        maxLength={80}
        autoComplete="off"
        {...field("title")}
      />
      <LabeledTextarea
        label="Qué hay que hacer"
        maxLength={600}
        {...field("tasks")}
      />
      <LabeledTextarea
        label="Qué se necesita (opcional)"
        rows={3}
        maxLength={300}
        help="Por ejemplo, saber tocar un instrumento."
        {...field("needs")}
      />
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <LabeledInput
          label="Cuándo"
          maxLength={120}
          autoComplete="off"
          help="Por ejemplo, domingos de 9 a 10 a. m."
          {...field("schedule")}
        />
        <LabeledInput
          label="Dónde"
          maxLength={120}
          autoComplete="off"
          help="La sede o un sitio público. No escribas la dirección de una casa."
          {...field("place")}
        />
        <LabeledInput
          label="Cupos"
          type="number"
          inputMode="numeric"
          min={1}
          max={100}
          {...field("capacity")}
        />
        <LabeledInput
          label="Último día para ofrecerse"
          type="date"
          min={today()}
          {...field("until")}
        />
      </div>
      <LabeledInput
        label="Enlace del grupo de WhatsApp (opcional)"
        type="url"
        inputMode="url"
        maxLength={300}
        autoComplete="off"
        help={whatsAppHelp}
        {...field("chat")}
      />
      <FormResult error={publish.error ?? edit.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          variant={service ? "default" : "go"}
          disabled={pending}
        >
          {pending ? "Guardando…" : service ? "Guardar cambios" : "Publicar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
