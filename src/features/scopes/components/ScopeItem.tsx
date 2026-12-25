import { useState } from "react"
import type { FormEvent } from "react"
import { ConfirmPanel } from "@/components/ConfirmPanel"
import { Button } from "@/components/ui/button"
import { closeScope, renameScope } from "@/features/scopes/api/scopes"
import type { Scope } from "@/features/scopes/api/scopes"
import { ScopeNameField } from "@/features/scopes/components/ScopeNameField"
import { useScopeChange } from "@/features/scopes/hooks/useScopes"
import { leaderNames } from "@/features/scopes/leaderNames"

export function ScopeItem({ scope }: { scope: Scope }) {
  const [mode, setMode] = useState<"view" | "rename" | "close">("view")
  const back = () => setMode("view")
  return (
    <li className="space-y-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold break-words">{scope.name}</h3>
          <p className="break-words text-muted-foreground">
            {scope.leaders.length > 0
              ? `A cargo de ${leaderNames(scope)}`
              : "Sin responsable"}
          </p>
        </div>
        {mode === "view" && (
          <div className="-mx-5 flex">
            <Button
              variant="ghost"
              aria-label={`Cambiar el nombre de ${scope.name}`}
              onClick={() => setMode("rename")}
            >
              Cambiar nombre
            </Button>
            <Button
              variant="ghost"
              aria-label={`Cerrar ${scope.name}`}
              onClick={() => setMode("close")}
            >
              Cerrar
            </Button>
          </div>
        )}
      </div>
      {mode === "rename" && <Rename scope={scope} onClose={back} />}
      {mode === "close" && <Close scope={scope} onClose={back} />}
    </li>
  )
}

type Props = { scope: Scope; onClose: () => void }

function Rename({ scope, onClose }: Props) {
  const [name, setName] = useState(scope.name)
  const rename = useScopeChange(renameScope)
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!rename.isPending)
      rename.mutate({ id: scope.id, name }, { onSuccess: onClose })
  }
  return (
    <form
      onSubmit={save}
      noValidate
      aria-label={`Cambiar el nombre de ${scope.name}`}
      className="max-w-md space-y-4"
    >
      <ScopeNameField
        value={name}
        autoFocus
        error={rename.error}
        onChange={(value) => {
          setName(value)
          rename.reset()
        }}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={rename.isPending}>
          {rename.isPending ? "Guardando…" : "Guardar"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  )
}

function Close({ scope, onClose }: Props) {
  const close = useScopeChange(closeScope)
  return (
    <div className="space-y-3">
      <ConfirmPanel
        label={`Cerrar ${scope.name}`}
        message={`${
          scope.leaders.length > 0
            ? `Le quita este rol a ${leaderNames(scope)} de inmediato. `
            : ""
        }No se puede volver a abrir, pero puedes crear otro con el mismo nombre.`}
        confirmLabel="Cerrar"
        pendingLabel="Cerrando…"
        pending={close.isPending}
        onConfirm={() => close.mutate(scope.id)}
        onCancel={onClose}
      />
      {close.error && (
        <p role="alert" className="text-destructive">
          {close.error.message}
        </p>
      )}
    </div>
  )
}
