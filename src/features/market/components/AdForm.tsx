import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import {
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/labeled"
import { FormActions } from "@/features/care/components/FormActions"
import { saveAd } from "@/features/market/api/market"
import type { AdKind, Contract, OwnAd } from "@/features/market/api/market"
import { useMarketChange } from "@/features/market/hooks/useMarket"
import { contractLabels } from "@/features/market/labels"

export function AdForm({
  ad,
  onClose,
}: {
  /** To correct it. */
  ad?: OwnAd
  onClose: () => void
}) {
  const [kind, setKind] = useState<AdKind>(ad?.kind ?? "BUSINESS")
  const [text, setText] = useState({
    title: ad?.title ?? "",
    about: ad?.about ?? "",
    neighborhood: ad?.neighborhood ?? "",
    contact: ad?.contact ?? "",
    employer: ad?.employer ?? "",
    schedule: ad?.schedule ?? "",
    pay: ad?.pay ?? "",
  })
  const [paid, setPaid] = useState(ad?.paid === false ? "no" : "yes")
  const [contract, setContract] = useState<Contract | "">(ad?.contract ?? "")
  const save = useMarketChange(saveAd)
  const job = kind === "JOB"
  const field = (name: keyof typeof text) => ({
    value: text[name],
    onChange: (event: { target: { value: string } }) =>
      setText({ ...text, [name]: event.target.value }),
  })
  const complete =
    text.title.trim() &&
    text.about.trim() &&
    text.neighborhood.trim() &&
    (!job ||
      (text.employer.trim() &&
        text.schedule.trim() &&
        contract &&
        text.pay.trim()))
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    const { title, about, neighborhood } = text
    save.mutate(
      {
        known: ad ?? null,
        kind,
        title,
        about,
        neighborhood,
        paid: job ? null : paid === "yes",
        contact: job ? null : text.contact.trim() || null,
        employer: job ? text.employer : null,
        schedule: job ? text.schedule : null,
        contract: job ? contract || null : null,
        pay: job ? text.pay : null,
      },
      { onSuccess: onClose }
    )
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => save.reset()}
      noValidate
      aria-label={ad ? "Corregir el anuncio" : "Publicar un anuncio"}
      className="max-w-xl space-y-5"
    >
      {!ad && (
        <LabeledSelect
          label="Qué quieres publicar"
          value={kind}
          onChange={(event) => setKind(event.target.value as AdKind)}
        >
          <option value="BUSINESS">Un emprendimiento</option>
          <option value="JOB">Un empleo</option>
        </LabeledSelect>
      )}
      {ad?.status === "PUBLISHED" && (
        <p>La oficina lo revisa otra vez. Mientras tanto no se muestra.</p>
      )}
      <LabeledInput
        label={job ? "Cargo" : "Nombre del emprendimiento"}
        maxLength={100}
        {...field("title")}
      />
      <LabeledTextarea
        label={job ? "Qué trabajo es" : "Qué ofreces"}
        help={
          job
            ? "No pidas dinero, fotos ni datos de religión, embarazo o salud."
            : "No se aceptan préstamos, inversiones, ventas en pirámide, apuestas, alcohol, armas ni medicinas."
        }
        maxLength={1000}
        {...field("about")}
      />
      {job && (
        <LabeledInput
          label="Quién contrata"
          maxLength={100}
          {...field("employer")}
        />
      )}
      <LabeledInput
        label="Barrio"
        help="Solo el barrio. No escribas la dirección de una casa."
        maxLength={100}
        {...field("neighborhood")}
      />
      {job ? (
        <>
          <LabeledInput
            label="Horario"
            maxLength={100}
            {...field("schedule")}
          />
          <LabeledSelect
            label="Tipo de contrato"
            value={contract}
            onChange={(event) => setContract(event.target.value as Contract)}
          >
            <option value="">Elige uno</option>
            {Object.entries(contractLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </LabeledSelect>
          <LabeledInput label="Pago" maxLength={100} {...field("pay")} />
        </>
      ) : (
        <>
          <LabeledSelect
            label="Modalidad"
            value={paid}
            onChange={(event) => setPaid(event.target.value)}
          >
            <option value="yes">Pagado</option>
            <option value="no">Voluntario, sin cobro</option>
          </LabeledSelect>
          <LabeledInput
            label="Cómo contactarte (opcional)"
            help="Lo ve toda la comunidad verificada."
            maxLength={100}
            {...field("contact")}
          />
        </>
      )}
      <FormResult error={save.error} />
      <FormActions
        label={save.isPending ? "Enviando…" : "Enviar a la oficina"}
        disabled={save.isPending || !complete}
        onClose={onClose}
      />
    </form>
  )
}
