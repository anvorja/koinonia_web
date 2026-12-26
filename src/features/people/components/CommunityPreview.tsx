import { cn } from "cn"
import { Link } from "react-router"
import { buttonVariants } from "@/components/ui/button"
import type { OwnData } from "@/features/people/api/people"
import { profileFacts } from "@/features/people/labels"

const reasons: Record<Exclude<OwnData["visibility"], "VISIBLE">, string> = {
  HIDDEN: "Nadie de la comunidad puede ver tu perfil.",
  WITHHELD:
    "La iglesia ocultó tu perfil de la comunidad. Habla con ella para saber por qué.",
  NOT_VERIFIED:
    "Todavía nadie te ve: la iglesia debe verificar tu cuenta primero.",
  BIRTH_DATE_MISSING:
    "Todavía nadie te ve: escribe tu fecha de nacimiento en «Tus datos».",
  UNDERAGE:
    "Nadie te ve: no mostramos perfiles de personas menores de 18 años.",
}

/** Built by the server with the same rules that others get. */
export function CommunityPreview({ data }: { data: OwnData }) {
  if (data.visibility !== "VISIBLE") {
    return <p className="max-w-prose">{reasons[data.visibility]}</p>
  }
  const { accountId, displayName, about } = data.community
  return (
    <div className="max-w-md space-y-2 rounded-2xl bg-card p-5">
      <p className="text-lg font-semibold break-words">
        {displayName ?? "Sin nombre"}
      </p>
      {about && <p className="break-words">{about}</p>}
      {profileFacts(data.community).map((fact) => (
        <p key={fact} className="break-words text-muted-foreground">
          {fact}
        </p>
      ))}
      <Link
        to={`/comunidad/personas/${accountId}`}
        className={cn(buttonVariants({ variant: "outline" }), "mt-2")}
      >
        Abrir tu perfil
      </Link>
    </div>
  )
}
