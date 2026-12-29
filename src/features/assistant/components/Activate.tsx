import { useQueryClient } from "@tanstack/react-query"
import { FormResult } from "@/components/FormResult"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { PolicyLink } from "@/features/privacy/components/PolicyLink"
import { useDecision, usePrivacy } from "@/features/privacy/hooks/usePrivacy"
import { purposes } from "@/features/privacy/purposes"
import { queryKeys } from "@/lib/queries"

/** The question leaves the church, so the person decides it before. */
export function Activate({ company }: { company: string }) {
  const { data, error, refetch } = usePrivacy()
  const client = useQueryClient()
  const decision = useDecision()
  if (error) return <ErrorNotice error={error} onRetry={() => void refetch()} />
  return (
    <section className="max-w-prose space-y-4">
      <h2 className="text-xl font-semibold">Antes de empezar</h2>
      <p>
        Tu pregunta la responde un programa de {company}, una empresa de fuera
        de la iglesia. {purposes.ASSISTANT.text}
      </p>
      <p>
        Puede equivocarse. No da consejo de doctrina ni de salud, y no atiende
        emergencias.
      </p>
      <PolicyLink>Leer la política de datos</PolicyLink>
      <FormResult error={decision.error} />
      <Button
        variant="go"
        disabled={!data?.policyVersion || decision.isPending}
        onClick={() =>
          decision.mutate(
            {
              purpose: "ASSISTANT",
              granted: true,
              policyVersion: data?.policyVersion ?? null,
            },
            {
              onSuccess: () =>
                client.invalidateQueries({ queryKey: queryKeys.assistant }),
            }
          )
        }
      >
        {decision.isPending ? "Activando…" : "Activar el asistente"}
      </Button>
    </section>
  )
}
