import { Link } from "react-router"

import { FormResult } from "@/components/FormResult"
import { LinkedText } from "@/components/LinkedText"
import { Button, buttonVariants } from "@/components/ui/button"
import { sendToPerson } from "@/features/assistant/api/assistant"
import {
  type Turn,
  useAssistantChange,
} from "@/features/assistant/hooks/useAssistant"

export function TurnItem({
  turn: { question, answer },
  mayForward,
}: {
  turn: Turn
  mayForward: boolean
}) {
  return (
    <li className="space-y-3 py-5">
      <h2 className="font-semibold break-words">{question}</h2>
      <p className="max-w-prose break-words whitespace-pre-line">
        <LinkedText>{answer.text}</LinkedText>
      </p>
      {answer.source && (
        <p className="text-sm break-words text-muted-foreground">
          Lo dice: {answer.source}
        </p>
      )}
      {answer.kind === "DANGER" && (
        <a href="tel:123" className={buttonVariants({ variant: "danger" })}>
          Llamar al 123
        </a>
      )}
      {answer.kind === "ADVICE" && mayForward && (
        <Link
          to="/oracion/mias"
          className={buttonVariants({ variant: "outline" })}
        >
          Escribirle a los pastores
        </Link>
      )}
      {answer.kind === "UNKNOWN" && mayForward && (
        <Forward question={question} />
      )}
    </li>
  )
}

/** Nothing reaches a person unless whoever asked wants it. */
function Forward({ question }: { question: string }) {
  const send = useAssistantChange(sendToPerson)
  return (
    <div className="space-y-3">
      {!send.isSuccess && (
        <>
          <p className="max-w-prose text-muted-foreground">
            La leen los pastores y la secretaría, con tu nombre.
          </p>
          <Button
            variant="outline"
            disabled={send.isPending}
            onClick={() => send.mutate(question)}
          >
            {send.isPending
              ? "Enviando…"
              : "Enviar a una persona de la iglesia"}
          </Button>
        </>
      )}
      <FormResult
        error={send.error}
        done={
          send.isSuccess && "Enviada. Te llegará un aviso con la respuesta."
        }
      />
    </div>
  )
}
