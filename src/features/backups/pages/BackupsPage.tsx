import { useId } from "react"
import { Link } from "react-router"
import { FormResult } from "@/components/FormResult"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice } from "@/components/QueryState"
import { Button, buttonVariants } from "@/components/ui/button"
import { goToSecondFactor } from "@/features/auth/api/session"
import type { Backups } from "@/features/backups/api/backups"
import { AskApp } from "@/features/backups/components/AskApp"
import { CopyGuide } from "@/features/backups/components/CopyGuide"
import { AddDevice } from "@/features/backups/components/AddDevice"
import { Devices } from "@/features/backups/components/Devices"
import { Step } from "@/features/backups/components/Step"
import { canConfirm } from "@/features/backups/device"
import {
  useBackups,
  useDownloadCopy,
  usePermit,
} from "@/features/backups/hooks/useBackups"
import { RoleOnly } from "@/features/office/components/RoleOnly"
import { useAuth } from "@/hooks/useAuth"
import { useIsDesktop } from "@/hooks/useIsDesktop"
import { formatDay, formatTime } from "@/lib/dates"
import { isTechnical } from "@/lib/people"

export function BackupsPage() {
  const { account } = useAuth()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Respaldo"
        description="Descarga una copia de todos los datos de Koinonía, para guardarla fuera del sistema. Sale cifrada: sin la clave de la iglesia nadie puede abrirla."
      />
      <RoleOnly
        allowed={isTechnical(account) && !account?.secondFactorNeeded}
        denied="Solo el superadministrador descarga copias."
      >
        <Content />
      </RoleOnly>
    </div>
  )
}

function Content() {
  const { data, error, refetch } = useBackups()
  const desktop = useIsDesktop()
  if (error && !data)
    return <ErrorNotice error={error} onRetry={() => void refetch()} />
  if (!data) return <p role="status">Cargando…</p>
  return (
    <>
      {!data.ready ? (
        <Notice>Este servidor todavía no puede hacer copias.</Notice>
      ) : !desktop ? (
        <Notice>
          La copia se descarga desde un computador, con la ventana grande.
        </Notice>
      ) : !canConfirm() ? (
        <Notice>
          Este navegador no permite confirmar con huella, rostro o PIN. Usa
          Chrome, Edge, Firefox o Safari al día.
        </Notice>
      ) : (
        <>
          <Steps backups={data} />
          {data.devices.length > 0 && (
            <Devices devices={data.devices} mayAdd={data.codeUntil !== null} />
          )}
        </>
      )}
      <CopyGuide />
      <Link
        to="/administracion/historial-de-respaldos"
        className={buttonVariants({ variant: "outline" })}
      >
        Ver el historial de respaldos
      </Link>
    </>
  )
}

const Notice = ({ children }: { children: string }) => (
  <p className="max-w-3xl panel px-5 py-6">{children}</p>
)

function Steps({
  backups: { codeUntil, devices, permitUntil, request, nextAt },
}: {
  backups: Backups
}) {
  const helpId = useId()
  const permit = usePermit()
  const download = useDownloadCopy()
  const known = devices.length > 0
  return (
    <ol className="max-w-3xl divide-y panel px-5">
      {request && !permitUntil ? (
        <Step number={1} title="Confirma en la app" done={false}>
          <AskApp request={request} />
        </Step>
      ) : (
        <>
          <Step
            number={1}
            title="Escribe tu código"
            done={codeUntil !== null || permitUntil !== null}
          >
            {codeUntil ? (
              <p>Listo. Sirve hasta las {formatTime(codeUntil)}</p>
            ) : (
              <>
                <p>
                  Ingresa otra vez con tu contraseña y el código de 6 números de
                  tu app de autenticación. Después vuelves a esta página.
                </p>
                <Button
                  variant={permitUntil ? "outline" : "go"}
                  onClick={() => goToSecondFactor("/administracion/respaldo")}
                >
                  Escribir el código
                </Button>
                {!permitUntil && !nextAt && (
                  <div className="space-y-4 border-t pt-4">
                    <p className="font-medium">O hazlo desde tu celular</p>
                    <AskApp request={null} />
                  </div>
                )}
              </>
            )}
          </Step>
          <Step number={2} title="Permite la copia" done={permitUntil !== null}>
            {!codeUntil && !permitUntil ? (
              <p className="text-muted-foreground">
                Primero escribe tu código.
              </p>
            ) : !known ? (
              <AddDevice />
            ) : (
              <>
                <label className="flex min-h-12 cursor-pointer items-start gap-4 has-disabled:cursor-default">
                  <span className="flex-1 space-y-1">
                    <span className="block font-medium">Permitir la copia</span>
                    <span id={helpId} className="block text-muted-foreground">
                      {permitUntil
                        ? `Sirve para una sola copia, hasta las ${formatTime(permitUntil)}`
                        : "Te pediremos la huella, el rostro o el PIN de tu equipo."}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={permitUntil !== null}
                    disabled={permit.isPending}
                    aria-label="Permitir la copia"
                    aria-describedby={helpId}
                    onChange={({ target }) => permit.mutate(target.checked)}
                    className="mt-0.5 shrink-0 accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </label>
                <FormResult
                  error={permit.error}
                  done={permit.isPending && "Esperando la confirmación…"}
                />
              </>
            )}
          </Step>
        </>
      )}
      <Step number={3} title="Descarga la copia" done={false}>
        {nextAt ? (
          <p>
            Ya se descargó una copia. La próxima se puede hacer desde{" "}
            {formatDay(nextAt).toLowerCase()}, {formatTime(nextAt)}
          </p>
        ) : (
          <>
            <p>
              Elige en qué carpeta guardarla. Si tu navegador no pregunta,
              búscala en Descargas.
            </p>
            <Button
              variant="go"
              disabled={!permitUntil || download.isPending}
              onClick={() => download.mutate()}
            >
              {download.isPending ? "Haciendo la copia…" : "Continuar"}
            </Button>
          </>
        )}
        <FormResult
          error={download.error}
          done={download.data === true && "La copia quedó en tu computador."}
        />
        <p className="text-muted-foreground">
          Tiene los datos de toda la iglesia. No la envíes por correo ni por
          chat, y bórrala a los 7 días, como promete la política. Avisamos de
          cada copia al administrador de la iglesia.
        </p>
      </Step>
    </ol>
  )
}
