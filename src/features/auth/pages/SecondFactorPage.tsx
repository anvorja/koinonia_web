import { useState } from "react"
import type { FormEvent } from "react"
import { QRCodeSVG } from "qrcode.react"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { LabeledInput } from "@/components/ui/labeled"
import type { AuthenticatorKey } from "@/features/auth/api/secondFactor"
import { goToSecondFactor } from "@/features/auth/api/session"
import { useSecondFactor } from "@/features/auth/hooks/useSecondFactor"

/** Only for a provider that has no page of its own to set up the app. */
export function SecondFactorPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Tu app de autenticación"
        description="Además de tu clave, un código que cambia cada 30 segundos protege los datos de la comunidad."
      />
      <SetUp />
    </div>
  )
}

function SetUp() {
  const { state, begin, confirm } = useSecondFactor()
  if (state.error)
    return (
      <ErrorNotice error={state.error} onRetry={() => void state.refetch()} />
    )
  if (!state.data) return <p role="status">Cargando…</p>
  if (!state.data.pending || confirm.isSuccess)
    return (
      <section
        role="status"
        className="max-w-2xl space-y-4 rounded-panel bg-secondary p-6"
      >
        <h2 className="text-xl font-semibold">Tu app ya está lista</h2>
        <p>
          Ingresa de nuevo con tu clave y el código que muestre la app. Si
          acabas de usar un código, espera a que cambie.
        </p>
        <Button onClick={() => goToSecondFactor()}>
          Ingresar con el código
        </Button>
        <p className="text-sm">
          El código se confirma en cada dispositivo. Si usas Koinonía en tu
          celular, ábrela allá y pulsa también «Confirmar con un código».
        </p>
      </section>
    )
  if (!begin.data)
    return (
      <section className="max-w-prose space-y-4">
        <p>
          Necesitas una app como Google Authenticator o Microsoft Authenticator
          en tu teléfono. Instálala antes de continuar.
        </p>
        <Button disabled={begin.isPending} onClick={() => begin.mutate()}>
          {begin.isPending ? "Preparando…" : "Ya tengo la app"}
        </Button>
        <FormResult error={begin.error} />
      </section>
    )
  return (
    <AddKey
      authenticatorKey={begin.data}
      pending={confirm.isPending}
      error={confirm.error}
      onEdit={confirm.reset}
      onConfirm={confirm.mutate}
    />
  )
}

function AddKey({
  authenticatorKey: { secret, uri },
  pending,
  error,
  onEdit,
  onConfirm,
}: {
  authenticatorKey: AuthenticatorKey
  pending: boolean
  error: Error | null
  onEdit: () => void
  onConfirm: (code: string) => void
}) {
  const [code, setCode] = useState("")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!pending) onConfirm(code)
  }
  return (
    <div className="grid items-start gap-8 panel p-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:p-8">
      {/* Cameras need dark over white, also in the dark theme. */}
      <div className="w-fit rounded-panel bg-white p-4">
        <QRCodeSVG
          value={uri}
          size={208}
          title="Código QR para tu app de autenticación"
        />
      </div>
      <div className="max-w-prose space-y-6">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Agrega Koinonía a tu app</h2>
          <p>
            En la app, elige agregar una cuenta y escanea este código. Si estás
            en el mismo teléfono, elige escribir la clave:
          </p>
          <p className="font-mono break-words select-all">
            {secret.match(/.{1,4}/g)?.join(" ")}
          </p>
          <p className="text-muted-foreground">
            No la compartas con nadie. Al salir de esta página no se vuelve a
            mostrar.
          </p>
        </div>
        <form onSubmit={submit} noValidate className="space-y-4">
          <LabeledInput
            label="Código de 6 números"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              onEdit()
            }}
          />
          <FormResult error={error} />
          <Button type="submit" disabled={pending}>
            {pending ? "Comprobando…" : "Comprobar el código"}
          </Button>
        </form>
      </div>
    </div>
  )
}
