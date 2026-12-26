import { useState } from "react"
import { cn } from "cn"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import type { OwnTalents } from "@/features/talents/api/talents"
import { OwnTalentItem } from "@/features/talents/components/OwnTalentItem"
import { TalentForm } from "@/features/talents/components/TalentForm"
import { useOwnTalents } from "@/features/talents/hooks/useTalents"

export function OwnTalentsPage() {
  const own = useOwnTalents()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Tus talentos"
        description="Lo que sabes hacer y lo que te gusta. Tú decides si la comunidad lo ve."
      />
      {own.data ? (
        <Talents own={own.data} />
      ) : own.error ? (
        <ErrorNotice error={own.error} onRetry={() => void own.refetch()} />
      ) : (
        <p role="status">Cargando…</p>
      )}
    </div>
  )
}

function Talents({ own: { shown, talents } }: { own: OwnTalents }) {
  const [adding, setAdding] = useState(false)
  return (
    <>
      <div className="flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-2xl bg-secondary px-5 py-4 text-secondary-foreground">
        <p className="max-w-prose font-medium">
          {shown
            ? "La comunidad los ve y puede pedirte contacto."
            : "Ahora nadie de la comunidad los ve. Para mostrarlos, activa «Mostrar mis talentos»."}
        </p>
        <Link
          to="/perfil/privacidad"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Privacidad
        </Link>
      </div>
      {adding ? (
        <TalentForm onClose={() => setAdding(false)} />
      ) : (
        <Button onClick={() => setAdding(true)}>Agregar</Button>
      )}
      {talents.length > 0 ? (
        <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
          {talents.map((talent) => (
            <OwnTalentItem key={talent.id} talent={talent} />
          ))}
        </ul>
      ) : (
        !adding && (
          <p className="max-w-prose text-muted-foreground">
            Todavía no has agregado ninguno. Puede ser tu profesión, un oficio,
            un instrumento o algo que te gustaría hacer.
          </p>
        )
      )}
    </>
  )
}
