import { useState } from "react"
import type { ReactNode } from "react"
import { useParams } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import {
  approveDraft,
  discardDraft,
  hideText,
  writeDraft,
} from "@/features/publishing/api/welcome"
import type {
  ManagedText,
  WelcomeText,
} from "@/features/publishing/api/welcome"
import { ConfirmAction } from "@/features/publishing/components/ConfirmAction"
import { WelcomeTextForm } from "@/features/publishing/components/WelcomeTextForm"
import { WelcomeWriterOnly } from "@/features/publishing/components/WelcomeWriterOnly"
import { useLeaveWith } from "@/features/publishing/hooks/useDoneNotice"
import {
  useManagedTexts,
  useTextChange,
} from "@/features/publishing/hooks/usePublishing"
import { useAuth } from "@/hooks/useAuth"
import { dayOf, formatDate } from "@/lib/dates"

const list = "/administracion/primeros-pasos"

export function TextPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Texto de Primeros Pasos" />
      <WelcomeWriterOnly>
        <Found />
      </WelcomeWriterOnly>
    </div>
  )
}

function Found() {
  const { slug } = useParams()
  const texts = useManagedTexts()
  const [editing, setEditing] = useState(false)
  return (
    <QueryState query={texts} empty="No encontramos ese texto.">
      {(items) => {
        const text = items.find((item) => item.slug === slug)
        if (!text) return <p>No encontramos ese texto.</p>
        const close = () => setEditing(false)
        return editing ? (
          <Edit text={text} onClose={close} />
        ) : (
          <div className="grid items-start gap-8 xl:grid-cols-2">
            {text.draft && (
              <Draft text={text} onEdit={() => setEditing(true)} />
            )}
            {text.approved && text.visible && (
              <Published text={text} onEdit={() => setEditing(true)} />
            )}
          </div>
        )
      }}
    </QueryState>
  )
}

function Edit({ text, onClose }: { text: ManagedText; onClose: () => void }) {
  const write = useTextChange(writeDraft)
  return (
    <WelcomeTextForm
      text={text.draft ?? text.approved ?? undefined}
      pending={write.isPending}
      error={write.error}
      onEdit={write.reset}
      onCancel={onClose}
      onSubmit={(changed) =>
        write.mutate(
          {
            slug: text.slug,
            text: changed,
            version: text.draft?.version ?? 0,
          },
          { onSuccess: onClose }
        )
      }
    />
  )
}

type Props = { text: ManagedText; onEdit: () => void }

function Draft({ text: { slug, draft }, onEdit }: Props) {
  const { account } = useAuth()
  const approve = useTextChange(approveDraft)
  const discard = useTextChange(discardDraft)
  const leave = useLeaveWith(list)
  if (!draft) return null
  const target = { slug, version: draft.version }
  return (
    <Reading
      heading="Por aprobar"
      note={`${draft.writtenBy ?? "Alguien del equipo"}, ${formatDate(dayOf(draft.writtenAt))}`}
      text={draft}
    >
      {!account?.approvesWelcome && (
        <p className="max-w-prose">
          Un pastor debe aprobarlo para que se publique.
        </p>
      )}
      <FormResult error={approve.error} />
      <div className="flex flex-wrap gap-3">
        {account?.approvesWelcome && (
          <Button
            variant="go"
            disabled={approve.isPending}
            onClick={() =>
              approve.mutate(target, {
                onSuccess: () => leave("El texto ya está publicado."),
              })
            }
          >
            {approve.isPending ? "Publicando…" : "Aprobar y publicar"}
          </Button>
        )}
        <Button variant="outline" onClick={onEdit}>
          Editar
        </Button>
        <ConfirmAction
          label="Descartar"
          message="Se borra este borrador y no se puede recuperar. Lo que ya estaba publicado no cambia."
          confirmLabel="Sí, descartarlo"
          pendingLabel="Descartando…"
          change={discard}
          onConfirm={() =>
            discard.mutate(target, {
              onSuccess: () => leave("Descartamos el borrador."),
            })
          }
        />
      </div>
    </Reading>
  )
}

function Published({ text, onEdit }: Props) {
  const { account } = useAuth()
  const hide = useTextChange(hideText)
  const leave = useLeaveWith(list)
  if (!text.approved) return null
  return (
    <Reading
      heading="Lo que se lee hoy"
      note={text.approvedAt && `Desde el ${formatDate(dayOf(text.approvedAt))}`}
      text={text.approved}
    >
      {!text.draft && (
        <Button variant="outline" onClick={onEdit}>
          Editar
        </Button>
      )}
      {account?.approvesWelcome && (
        <ConfirmAction
          label="Dejar de publicarlo"
          message="Deja de verse en la web y en la app. El texto queda como borrador para corregirlo y publicarlo de nuevo."
          confirmLabel="Sí, dejar de publicarlo"
          pendingLabel="Quitándolo…"
          change={hide}
          onConfirm={() =>
            hide.mutate(text.slug, {
              onSuccess: () => leave("El texto ya no se ve."),
            })
          }
        />
      )}
    </Reading>
  )
}

function Reading({
  heading,
  note,
  text,
  children,
}: {
  heading: string
  note: string | null
  text: WelcomeText
  children: ReactNode
}) {
  return (
    <section className="space-y-5 panel p-6">
      <div>
        <h2 className="text-xl font-semibold">{heading}</h2>
        <p className="text-muted-foreground">{note}</p>
      </div>
      <article className="space-y-3 border-t pt-5">
        <h3 className="text-lg font-semibold break-words">{text.title}</h3>
        <p className="break-words text-muted-foreground">{text.summary}</p>
        <p className="max-w-prose leading-relaxed break-words whitespace-pre-line">
          {text.body}
        </p>
      </article>
      <div className="space-y-5 border-t pt-5 empty:hidden">{children}</div>
    </section>
  )
}
