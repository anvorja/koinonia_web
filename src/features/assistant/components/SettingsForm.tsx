import { useId, useState } from "react"
import type { FormEvent } from "react"
import { FormResult } from "@/components/FormResult"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import { saveSettings } from "@/features/assistant/api/assistant"
import type { AssistantPanel } from "@/features/assistant/api/assistant"
import { useAssistantChange } from "@/features/assistant/hooks/useAssistant"

const MAX = 100

export function SettingsForm({ panel }: { panel: AssistantPanel }) {
  const id = useId()
  const [open, setOpen] = useState(panel.open)
  const [model, setModel] = useState(panel.model)
  const [testing, setTesting] = useState(panel.testing)
  const [dollars, setDollars] = useState(String(panel.dollars))
  const save = useAssistantChange(saveSettings)
  const chosen = panel.options.find((each) => each.model === model)
  const blocked = !chosen?.ready
    ? `Falta la clave de ${chosen?.company ?? "la empresa"}. Ponla en «Claves».`
    : !panel.policyReady
      ? "La política de datos todavía no explica el asistente."
      : null
  const most = Number(dollars)
  const valid = Number.isInteger(most) && most >= 1 && most <= MAX
  const changed =
    open !== panel.open ||
    testing !== panel.testing ||
    model !== panel.model ||
    most !== panel.dollars
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (valid && !save.isPending)
      save.mutate({
        open,
        model,
        dollars: most,
        testing,
        version: panel.version,
      })
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="font-medium">Modelo</legend>
        <div className="divide-y panel px-5">
          {panel.options.map((each) => (
            <label
              key={each.model}
              className="flex min-h-12 cursor-pointer items-start gap-4 py-4"
            >
              <input
                type="radio"
                name={`${id}-model`}
                checked={model === each.model}
                onChange={() => {
                  setModel(each.model)
                  save.reset()
                }}
                className="mt-1 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <span className="space-y-1">
                <span className="block font-medium">{each.title}</span>
                <span className="block text-muted-foreground">
                  De {each.company}.{" "}
                  {each.ready ? "Clave puesta." : "Falta la clave."}
                  {each.balance && ` Saldo: ${each.balance}.`}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="max-w-48">
        <LabeledInput
          label="Tope del mes, en dólares"
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX}
          value={dollars}
          onChange={(event) => {
            setDollars(event.target.value)
            save.reset()
          }}
        />
      </div>
      <div className="space-y-2">
        <label className="flex min-h-12 cursor-pointer items-center gap-4 has-disabled:cursor-default">
          <input
            type="checkbox"
            role="switch"
            checked={open}
            // It can always be closed.
            disabled={!open && blocked !== null}
            aria-describedby={`${id}-open`}
            onChange={(event) => {
              setOpen(event.target.checked)
              save.reset()
            }}
            className="shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <span className="font-medium">Abierto a la comunidad</span>
        </label>
        <p id={`${id}-open`} className="text-muted-foreground">
          {blocked ??
            (open
              ? "Toda persona con cuenta puede preguntar. Apágalo si todavía lo estás probando: tú puedes usarlo aunque esté cerrado."
              : "Mientras esté cerrado, solo tú puedes preguntar, para probarlo.")}
        </p>
      </div>
      <div className="space-y-2">
        <label className="flex min-h-12 cursor-pointer items-center gap-4">
          <input
            type="checkbox"
            role="switch"
            checked={testing}
            aria-describedby={`${id}-testing`}
            onChange={(event) => {
              setTesting(event.target.checked)
              save.reset()
            }}
            className="shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <span className="font-medium">Modo de prueba</span>
        </label>
        <p id={`${id}-testing`} className="text-muted-foreground">
          {testing
            ? "Solo para ti: preguntas sin límites ni pausas, y todo queda guardado en «Pruebas». No escribas datos de personas reales. El tope de dinero sigue."
            : "Te aplican los mismos límites y pausas que a los demás, y no se guarda lo que preguntas. Enciéndelo para probar."}
        </p>
      </div>
      <FormResult error={save.error} />
      <Button type="submit" disabled={!valid || !changed || save.isPending}>
        {save.isPending ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  )
}
