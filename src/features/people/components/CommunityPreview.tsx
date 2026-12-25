import type { OwnData } from "@/features/people/api/people"

const reasons: Record<Exclude<OwnData["visibility"], "VISIBLE">, string> = {
  HIDDEN: "Nadie de la comunidad puede ver tu perfil.",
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
  const { displayName, about, neighborhood, ...profile } = data.community
  const facts = [
    neighborhood && `Barrio ${neighborhood}`,
    profile.member &&
      (profile.memberSinceYear
        ? `Miembro desde ${profile.memberSinceYear}`
        : "Miembro"),
    profile.baptized && "Bautismo confirmado por la iglesia",
  ].filter(Boolean)
  return (
    <div className="max-w-md space-y-2 rounded-2xl bg-card p-5">
      <p className="text-lg font-semibold break-words">
        {displayName ?? "Sin nombre"}
      </p>
      {about && <p className="break-words">{about}</p>}
      {facts.map((fact) => (
        <p key={String(fact)} className="break-words text-muted-foreground">
          {fact}
        </p>
      ))}
    </div>
  )
}
