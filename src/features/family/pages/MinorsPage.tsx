import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import type { MinorCase } from "@/features/family/api/family"
import { MinorCaseItem } from "@/features/family/components/MinorCaseItem"
import { useMinorCases } from "@/features/family/hooks/useFamily"
import { useAuth } from "@/hooks/useAuth"

export function MinorsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Representantes de menores"
        description="Confirma quién responde por un menor después de ver el documento."
      />
      {account?.secondFactorNeeded ? <SecondFactorNotice /> : <Cases />}
    </div>
  )
}

function Cases() {
  return (
    <QueryState
      query={useMinorCases()}
      empty="Nadie ha pedido representar a un menor."
    >
      {(items) => (
        <div className="space-y-10">
          <Group
            title="Por confirmar"
            items={items.filter(({ status }) => status === "OPEN")}
          />
          <Group
            title="Confirmados"
            items={items.filter(({ status }) => status === "CONFIRMED")}
          />
        </div>
      )}
    </QueryState>
  )
}

function Group({ title, items }: { title: string; items: MinorCase[] }) {
  if (items.length === 0) return null
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="divide-y rounded-2xl bg-card px-5">
        {items.map((each) => (
          <MinorCaseItem key={`${each.id}-${each.version}`} found={each} />
        ))}
      </ul>
    </section>
  )
}
