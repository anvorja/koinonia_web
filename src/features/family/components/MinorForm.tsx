import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { Check } from "@/components/ui/check"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { declareMinor } from "@/features/family/api/family"
import type { TieKind } from "@/features/family/api/family"
import { TieOptions } from "@/features/family/components/TieOptions"
import { useFamilyChange } from "@/features/family/hooks/useFamily"
import { minorTieLabels } from "@/features/family/labels"
import { usePolicy } from "@/features/privacy/hooks/usePrivacy"
import { today } from "@/lib/dates"

export function MinorForm({ onClose }: { onClose: () => void }) {
  const policy = usePolicy()
  const [kind, setKind] = useState<TieKind | "">("")
  const [legalName, setLegalName] = useState("")
  const [birthDate, setBirthDate] = useState("")
  const [authorized, setAuthorized] = useState(false)
  const send = useFamilyChange(declareMinor)
  const complete = kind && legalName.trim() && birthDate && authorized
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (kind && policy.data && !send.isPending)
      send.mutate(
        {
          kind,
          legalName,
          birthDate,
          authorized,
          policyVersion: policy.data.version,
        },
        { onSuccess: onClose }
      )
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      <LabeledInput
        label="Nombre completo del menor"
        help="Como está en su documento."
        autoFocus
        autoComplete="off"
        maxLength={120}
        value={legalName}
        onChange={(event) => {
          setLegalName(event.target.value)
          send.reset()
        }}
      />
      <LabeledInput
        label="Fecha de nacimiento"
        type="date"
        max={today()}
        value={birthDate}
        onChange={(event) => {
          setBirthDate(event.target.value)
          send.reset()
        }}
      />
      <LabeledSelect
        label="¿Qué eres del menor?"
        value={kind}
        onChange={(event) => setKind(event.target.value as TieKind)}
      >
        <TieOptions labels={minorTieLabels} />
      </LabeledSelect>
      <Check
        label="Lo represento legalmente y autorizo que la iglesia use sus datos"
        help={
          <>
            Según la{" "}
            <Link
              to="/privacidad"
              className="font-semibold text-secondary-foreground underline underline-offset-4"
            >
              política de datos
            </Link>
            .
          </>
        }
        checked={authorized}
        onChange={setAuthorized}
      />
      <FormResult error={send.error ?? policy.error} />
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          disabled={send.isPending || !policy.data || !complete}
        >
          {send.isPending ? "Enviando…" : "Enviar a la iglesia"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}
