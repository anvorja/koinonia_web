import { AskContact } from "@/features/talents/components/AskContact"
import { TalentFacts } from "@/features/talents/components/TalentFacts"
import { usePersonTalents } from "@/features/talents/hooks/useTalents"

/** On the profile of someone. Without talents, or without permission, there is nothing to say. */
export function PersonTalents({
  accountId,
  name,
  own,
}: {
  accountId: string
  name: string
  own: boolean
}) {
  const { data } = usePersonTalents(accountId)
  if (!data || data.length === 0) return null
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Talentos</h2>
      <ul className="max-w-3xl divide-y rounded-2xl bg-card px-5">
        {data.map((talent) => (
          <li key={talent.id} className="space-y-4 py-5">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold break-words">
                {talent.title}
              </h3>
              <TalentFacts talent={talent} />
            </div>
            {!own && <AskContact talent={talent} name={name} />}
          </li>
        ))}
      </ul>
    </section>
  )
}
