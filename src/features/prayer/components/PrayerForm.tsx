import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledSelect, LabeledTextarea } from "@/components/ui/labeled"
import { editPrayer, writePrayer } from "@/features/prayer/api/prayer"
import type {
  Audience,
  OwnPrayer,
  PrayerDraft,
} from "@/features/prayer/api/prayer"
import { usePrayerChange } from "@/features/prayer/hooks/usePrayers"
import { audienceHelp, audienceLabels } from "@/features/prayer/labels"
import { useAuth } from "@/hooks/useAuth"
import { ApiError } from "@/lib/api"

/** @param prayer the one that changes; without it, a new one */
export function PrayerForm({
  prayer,
  onClose,
}: {
  prayer?: OwnPrayer
  onClose: () => void
}) {
  const { account } = useAuth()
  const [audience, setAudience] = useState<Audience | "">(
    prayer?.audience ?? ""
  )
  const [anonymous, setAnonymous] = useState(prayer?.anonymous ?? false)
  const [text, setText] = useState(prayer?.text ?? "")
  const [thanks, setThanks] = useState(prayer?.thanks ?? "")
  const [missing, setMissing] = useState(false)
  const save = usePrayerChange<PrayerDraft, unknown>((draft) =>
    prayer
      ? editPrayer({ ...draft, id: prayer.id, version: prayer.version })
      : writePrayer(draft)
  )
  const edited = () => {
    setMissing(false)
    save.reset()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    if (!audience) return setMissing(true)
    save.mutate({ audience, anonymous, text, thanks }, { onSuccess: onClose })
  }
  const audiences = (Object.keys(audienceLabels) as Audience[]).filter(
    (each) => each !== "COMMUNITY" || account?.communityAccess
  )
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={prayer ? "Cambiar la petición" : "Escribir una petición"}
      className="max-w-xl space-y-5"
    >
      <LabeledSelect
        label="¿Quién puede leerla?"
        autoFocus
        value={audience}
        aria-invalid={missing}
        help={audience && audienceHelp[audience]}
        onChange={(event) => {
          setAudience(event.target.value as Audience)
          edited()
        }}
      >
        <option value="" disabled>
          Elige una opción
        </option>
        {audiences.map((each) => (
          <option key={each} value={each}>
            {audienceLabels[each]}
          </option>
        ))}
      </LabeledSelect>
      <LabeledTextarea
        label="Tu petición"
        maxLength={600}
        value={text}
        help={
          audience === "COMMUNITY" &&
          "Si hablas de otra persona, no pongas su nombre ni detalles suyos."
        }
        onChange={(event) => {
          setText(event.target.value)
          edited()
        }}
      />
      {prayer && (
        <LabeledTextarea
          label="Agradecimiento (opcional)"
          rows={3}
          maxLength={600}
          value={thanks}
          onChange={(event) => {
            setThanks(event.target.value)
            edited()
          }}
        />
      )}
      {audience && audience !== "ONLY_ME" && (
        <Check
          label="No mostrar mi nombre"
          help="Nadie lo verá, tampoco los pastores. El sistema guarda que es tuya para que puedas cambiarla o borrarla."
          checked={anonymous}
          onChange={(checked) => {
            setAnonymous(checked)
            edited()
          }}
        />
      )}
      <FormResult
        error={missing ? new Error("Elige quién puede leerla.") : save.error}
      />
      {save.error instanceof ApiError &&
        save.error.code === "CONSENT_NEEDED" && (
          <Link
            to="/perfil/privacidad"
            className="inline-block font-semibold text-secondary-foreground underline underline-offset-4"
          >
            Ir a Privacidad
          </Link>
        )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
