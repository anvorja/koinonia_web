import { cn } from "cn"
import { FilePlus2 } from "lucide-react"
import { Link } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { DoneNotice } from "@/features/publishing/components/DoneNotice"
import { ManagedTextList } from "@/features/publishing/components/ManagedTextList"
import { WelcomeWriterOnly } from "@/features/publishing/components/WelcomeWriterOnly"
import { useManagedTexts } from "@/features/publishing/hooks/usePublishing"

export function ManageWelcomePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Editar Primeros Pasos"
        description="Cada cambio queda como borrador hasta que un pastor lo aprueba. Mientras tanto se sigue leyendo el texto anterior."
        actions={
          <Link
            to="/administracion/primeros-pasos/nuevo"
            className={cn(buttonVariants())}
          >
            <FilePlus2 aria-hidden />
            Escribir un texto
          </Link>
        }
      />
      <DoneNotice />
      <WelcomeWriterOnly>
        <Texts />
      </WelcomeWriterOnly>
    </div>
  )
}

function Texts() {
  return (
    <QueryState
      query={useManagedTexts()}
      empty="Todavía no hay textos. Escribe el primero."
    >
      {(texts) => <ManagedTextList texts={texts} />}
    </QueryState>
  )
}
