import { useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput, LabeledSelect } from "@/components/ui/labeled"
import { PersonSuspension } from "@/features/roles/components/PersonSuspension"
import {
  addNote,
  closeReport,
  hideProfile,
  linkAccount,
  reopenReport,
  showProfile,
  takeReport,
} from "@/features/safety/api/reports"
import type { Report, ReportOutcome } from "@/features/safety/api/reports"
import { TextAction } from "@/features/safety/components/TextAction"
import { useReportChange } from "@/features/safety/hooks/useReports"
import { outcomeLabels } from "@/features/safety/labels"
import { useAuth } from "@/hooks/useAuth"

type Props = { report: Report }

/** What the person who looks at a report can do with it now. */
export function AttendReport({ report }: Props) {
  if (report.status === "CLOSED") return <Reopen report={report} />
  if (!report.mine) return <Take report={report} />
  return (
    <div className="space-y-10">
      <Account report={report} />
      {report.account && <Measures report={report} />}
      <Note report={report} />
      <Close report={report} />
    </div>
  )
}

function Take({ report }: Props) {
  const take = useReportChange(takeReport)
  return (
    <section className="space-y-4 rounded-2xl bg-card p-5">
      <p>
        {report.responsible
          ? `La tiene a cargo ${report.responsible}. Si la tomas, quedará a tu nombre.`
          : "Para tomar medidas o responder, primero hazte cargo."}
      </p>
      <Button disabled={take.isPending} onClick={() => take.mutate(report)}>
        {take.isPending ? "Guardando…" : "Hacerme cargo"}
      </Button>
      <FormResult error={take.error} />
    </section>
  )
}

function Reopen({ report }: Props) {
  const reopen = useReportChange(reopenReport)
  return (
    <section className="space-y-4 rounded-2xl bg-card p-5">
      <p>
        Respuesta que se envió:{" "}
        <span className="break-words">{report.answer}</span>
      </p>
      <TextAction
        label="Abrirla de nuevo"
        field="¿Por qué se revisa otra vez?"
        help="Queda a tu cargo y la persona verá que está en revisión."
        send="Abrir de nuevo"
        change={reopen}
        onSend={(reason, done) =>
          reopen.mutate({ ...pick(report), reason }, { onSuccess: done })
        }
      />
    </section>
  )
}

function Account({ report }: Props) {
  const [code, setCode] = useState("")
  const link = useReportChange(linkAccount)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!link.isPending)
      link.mutate({ ...pick(report), code }, { onSuccess: () => setCode("") })
  }
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Cuenta denunciada</h2>
      {report.account ? (
        <>
          <p className="break-words">
            {report.account.displayName ?? "Sin nombre"}, código{" "}
            {report.account.code}
          </p>
          <Button
            variant="outline"
            disabled={link.isPending}
            onClick={() => link.mutate({ ...pick(report), code: "" })}
          >
            No es esta cuenta
          </Button>
          <FormResult error={link.error} />
        </>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <LabeledInput
            label="Código de la cuenta"
            maxLength={8}
            autoComplete="off"
            autoCapitalize="characters"
            value={code}
            help="Son 8 letras y números. La persona lo ve en su perfil, y la iglesia en «Personas y roles»."
            onChange={(event) => {
              setCode(event.target.value)
              link.reset()
            }}
          />
          <Button
            type="submit"
            variant="outline"
            disabled={link.isPending || code.trim() === ""}
          >
            {link.isPending ? "Buscando…" : "Indicar la cuenta"}
          </Button>
          <FormResult error={link.error} />
        </form>
      )}
    </section>
  )
}

function Measures({ report }: Props) {
  const { account } = useAuth()
  const hide = useReportChange(hideProfile)
  const show = useReportChange(showProfile)
  const refresh = useReportChange(async () => null)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Medidas</h2>
      {report.profileHidden ? (
        <div className="space-y-3">
          <p>Su perfil está oculto para la comunidad.</p>
          <Button
            variant="outline"
            disabled={show.isPending}
            onClick={() => show.mutate(report.id)}
          >
            {show.isPending ? "Guardando…" : "Mostrarlo de nuevo"}
          </Button>
          <FormResult error={show.error} />
        </div>
      ) : (
        <TextAction
          label="Ocultar su perfil"
          field="Motivo"
          help="Solo lo lee el equipo. Podrá seguir usando su cuenta y verá que la iglesia ocultó su perfil."
          send="Ocultar"
          change={hide}
          onSend={(text, done) =>
            hide.mutate({ id: report.id, text }, { onSuccess: done })
          }
        />
      )}
      {report.suspended && <p>Su cuenta está suspendida.</p>}
      {account?.suspendsPeople && report.account ? (
        <PersonSuspension
          person={{ ...report.account, suspended: report.suspended }}
          onChanged={() => refresh.mutate(undefined)}
        />
      ) : (
        <p className="text-muted-foreground">
          Si hace falta suspender la cuenta, pídeselo a un pastor.
        </p>
      )}
    </section>
  )
}

function Note({ report }: Props) {
  const note = useReportChange(addNote)
  return (
    <TextAction
      label="Agregar una nota"
      field="Nota"
      help="Solo la lee el equipo. No se puede cambiar después."
      send="Guardar"
      change={note}
      onSend={(text, done) =>
        note.mutate({ id: report.id, text }, { onSuccess: done })
      }
    />
  )
}

function Close({ report }: Props) {
  const [outcome, setOutcome] = useState<ReportOutcome>("MEASURES")
  const close = useReportChange(closeReport)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Terminar</h2>
      <TextAction
        label="Responder y terminar"
        field="Respuesta para quien denunció"
        help="La persona la leerá. No cuentes las medidas ni datos de otras personas."
        send="Terminar"
        change={close}
        onSend={(answer) => close.mutate({ ...pick(report), outcome, answer })}
      >
        <LabeledSelect
          label="¿Cómo termina?"
          value={outcome}
          help="Solo lo ve el equipo."
          onChange={(event) => setOutcome(event.target.value as ReportOutcome)}
        >
          {Object.entries(outcomeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </LabeledSelect>
      </TextAction>
    </section>
  )
}

const pick = ({ id, version }: Report) => ({ id, version })
