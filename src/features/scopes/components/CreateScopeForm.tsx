import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { createScope } from "@/features/scopes/api/scopes"
import { ScopeNameField } from "@/features/scopes/components/ScopeNameField"
import { useScopeChange } from "@/features/scopes/hooks/useScopes"
import { scopeKinds } from "@/lib/scopes"
import type { ScopeKind } from "@/lib/scopes"

export function CreateScopeForm({ kinds }: { kinds: ScopeKind[] }) {
  const id = useId()
  const [kind, setKind] = useState(kinds[0])
  const [name, setName] = useState("")
  const create = useScopeChange(createScope)
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (create.isPending) return
    create.mutate({ kind, name }, { onSuccess: () => setName("") })
  }
  return (
    <form onSubmit={save} noValidate className="max-w-md space-y-4">
      <div className="space-y-2">
        <label htmlFor={id} className="block font-medium">
          Tipo
        </label>
        <select
          id={id}
          value={kind}
          onChange={(event) => {
            setKind(event.target.value as ScopeKind)
            create.reset()
          }}
          className={fieldClass}
        >
          {kinds.map((option) => (
            <option key={option} value={option}>
              {scopeKinds[option].one}
            </option>
          ))}
        </select>
      </div>
      <ScopeNameField
        value={name}
        error={create.error}
        onChange={(value) => {
          setName(value)
          create.reset()
        }}
      />
      <Button type="submit" disabled={create.isPending}>
        {create.isPending ? "Creando…" : "Crear"}
      </Button>
      <p role="status" className="text-muted-foreground empty:hidden">
        {create.data && `Creaste «${create.data.name}».`}
      </p>
    </form>
  )
}
