import { useId, useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"
import { Modal } from "@/components/Modal"
import { Button } from "@/components/ui/button"
import { fieldClass } from "@/components/ui/field"
import { useCloseAccount } from "@/features/profile/hooks/useOwnClosure"

const WORD = "BORRAR"

export function DeleteAccount() {
  const [open, setOpen] = useState(false)
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Borrar tu cuenta</h2>
      <p className="max-w-prose">
        Dejas de usar Koinonía hoy y tienes 30 días para arrepentirte.
      </p>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Borrar mi cuenta
      </Button>
      {open && <DeleteForm onClose={() => setOpen(false)} />}
    </section>
  )
}

function DeleteForm({ onClose }: { onClose: () => void }) {
  const id = useId()
  const [word, setWord] = useState("")
  const close = useCloseAccount()
  const ready = word.trim().toUpperCase() === WORD
  const save = (event: FormEvent) => {
    event.preventDefault()
    if (ready && !close.isPending) close.mutate(word)
  }
  return (
    <Modal title="Borrar tu cuenta" onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-4">
        <p>
          Dejas de aparecer y de usar Koinonía en este momento. A los 30 días se
          borra para siempre lo que guardaste. Si te arrepientes antes, ingresa
          de nuevo y recupérala.
        </p>
        <p>
          La iglesia conserva solo lo que explica la{" "}
          <Link to="/privacidad" className="font-medium underline">
            política de datos
          </Link>
          . Si diriges un grupo o un ministerio, avisa antes a la iglesia.
        </p>
        <div className="space-y-2">
          <label htmlFor={`${id}-word`} className="block font-medium">
            Para confirmar, escribe {WORD}
          </label>
          <input
            id={`${id}-word`}
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            value={word}
            onChange={(event) => setWord(event.target.value)}
            className={fieldClass}
          />
        </div>
        {close.error && (
          <p role="alert" className="text-destructive">
            {close.error.message}
          </p>
        )}
        <div className="dialog-actions">
          <Button
            type="submit"
            variant="danger"
            disabled={!ready || close.isPending}
          >
            {close.isPending ? "Un momento…" : "Borrar mi cuenta"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Volver
          </Button>
        </div>
      </form>
    </Modal>
  )
}
