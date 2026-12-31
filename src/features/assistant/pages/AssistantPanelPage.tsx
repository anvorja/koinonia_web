import { Block } from "@/components/Block"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Refresh } from "@/components/Refresh"
import { Guarding } from "@/features/assistant/components/Guarding"
import { Keys } from "@/features/assistant/components/Keys"
import { SettingsForm } from "@/features/assistant/components/SettingsForm"
import { Spend } from "@/features/assistant/components/Spend"
import { useAssistantPanel } from "@/features/assistant/hooks/useAssistant"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

export function AssistantPanelPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-8">
      <PageHeader
        title="Manejar el asistente"
        description="Quién responde, cuánto puede costar, cuánto ha costado y qué ha rechazado."
      />
      <RoleOnly
        allowed={isTechnical(account)}
        denied="Solo el superadministrador maneja el asistente."
      >
        <Panel />
      </RoleOnly>
    </div>
  )
}

function Panel() {
  const query = useAssistantPanel()
  const { data, error, refetch } = query
  if (error && !data)
    return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  return (
    <div className="space-y-8">
      <Refresh query={query}>
        El gasto y «Cómo se cuida» se actualizan solos.
      </Refresh>
      <div className="grid items-start gap-12 *:min-w-0 xl:grid-cols-2">
        <div className="space-y-12">
          <Block
            title="Quién responde"
            more={{ to: "/asistente", label: "Probarlo" }}
          >
            <SettingsForm key={data.version} panel={data} />
          </Block>
          <Block
            title="Pruebas"
            more={{
              to: "/administracion/asistente/pruebas",
              label: "Ver las pruebas",
            }}
          >
            <p className="max-w-prose">
              Lo que preguntas en modo de prueba queda guardado, con sus propias
              cantidades, para corregir las respuestas.
            </p>
          </Block>
          <Block title="Claves">
            <Keys options={data.options} />
          </Block>
          <Block title="Cómo se cuida">
            <Guarding panel={data} />
          </Block>
        </div>
        <Block title="Gasto de este mes">
          <Spend panel={data} />
        </Block>
      </div>
    </div>
  )
}
