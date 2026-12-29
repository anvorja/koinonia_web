import { useId } from "react"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import type { NoticeChoice } from "@/features/notices/api/notices"
import {
  useChooseNotices,
  useNoticeChoices,
} from "@/features/notices/hooks/useNotices"
import { useOffice } from "@/features/office/hooks/useOffice"

export function NoticeChoicesPage() {
  const { data, error, refetch } = useNoticeChoices()
  const { sections } = useOffice()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Avisos en tu celular"
        description="Elige qué temas llegan a tus celulares. Los que apagues siguen en la campana."
      />
      <QueryState
        query={{
          data: data?.filter(({ office }) => !office || sections.length > 0),
          error,
          refetch,
        }}
        empty="No hay temas para elegir."
      >
        {(choices) => (
          <ul className="max-w-3xl divide-y panel px-5">
            {choices.map((choice) => (
              <ChoiceRow key={choice.topic} choice={choice} />
            ))}
          </ul>
        )}
      </QueryState>
      <div className="max-w-prose space-y-3 text-sm text-muted-foreground">
        <p>
          Algunos no se apagan por tema: los de tu cuenta, las denuncias
          urgentes, las visitas que te asignan y los cambios en un encuentro o
          un viaje al que vas.
        </p>
        <p>
          Para que lleguen, activa los avisos en la app: abre la campana y pulsa
          «Activar avisos».
        </p>
      </div>
    </div>
  )
}

function ChoiceRow({ choice }: { choice: NoticeChoice }) {
  const id = useId()
  const { mutate, isPending, error } = useChooseNotices()
  return (
    <li className="space-y-3 py-4">
      <label className="flex min-h-12 cursor-pointer items-start gap-4 has-disabled:cursor-default">
        <span className="flex-1 space-y-1">
          <span className="block font-medium">{choice.title}</span>
          <span id={id} className="block text-muted-foreground">
            {choice.text}
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={choice.on}
          disabled={isPending}
          aria-label={choice.title}
          aria-describedby={id}
          onChange={({ target }) =>
            mutate({ topic: choice.topic, on: target.checked })
          }
          className="mt-0.5 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </label>
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
    </li>
  )
}
