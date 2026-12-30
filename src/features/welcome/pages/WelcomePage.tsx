import { Link } from "react-router"
import { LinkedText } from "@/components/LinkedText"
import { PageHeader } from "@/components/PageHeader"
import { ErrorNotice, QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { Contact } from "@/features/welcome/components/Contact"
import { Fold } from "@/features/welcome/components/Fold"
import { Office } from "@/features/welcome/components/Office"
import { Schedule } from "@/features/welcome/components/Schedule"
import { useChurch } from "@/features/welcome/hooks/useChurch"
import { useWelcomeContents } from "@/features/welcome/hooks/useWelcomeContents"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

export function WelcomePage() {
  const contents = useWelcomeContents()
  const church = useChurch()
  const { account } = useAuth()
  return (
    <div className="space-y-10">
      <PageHeader
        title="Primeros Pasos"
        description="Conoce la iglesia a tu ritmo. No necesitas una cuenta para leer esto."
      />
      <QueryState
        query={contents}
        empty="Estamos preparando esta sección. Mientras tanto, puedes consultar la agenda."
      >
        {(items) => (
          <div className="divide-y panel px-5">
            {items.map((content) => (
              <Fold
                key={content.slug}
                title={content.title}
                summary={content.summary}
              >
                {content.body}
              </Fold>
            ))}
          </div>
        )}
      </QueryState>
      {church.data ? (
        <>
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Cuándo nos reunimos</h2>
            <Schedule days={church.data.schedule} />
          </section>
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Secretaría</h2>
            <Office office={church.data.office} />
          </section>
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Escríbenos y síguenos</h2>
            <Contact church={church.data} />
          </section>
          {!isTechnical(account) && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-xl font-semibold">Hablar con un pastor</h2>
              <p>
                Puedes pedirlo aquí: escribe una petición, cuenta que quieres
                hablar con un pastor y cómo llamarte, y elige «Los pastores».
                Solo la leen ellos.
              </p>
              <p>
                Es una solicitud, no una cita segura: el pastor responde según
                su tiempo. Lo mejor es acercarte a la oficina o a la secretaría
                de la iglesia, o llamar antes. Si estás en peligro, llama al
                123.
              </p>
              <Link
                to="/oracion/mias"
                className={buttonVariants({ variant: "secondary" })}
              >
                Escribir a los pastores
              </Link>
            </section>
          )}
          {church.data.about.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">Quiénes somos</h2>
              <dl className="divide-y panel px-5">
                {church.data.about.map(({ title, text }) => (
                  <div key={title} className="space-y-2 py-5">
                    <dt className="text-lg font-semibold">{title}</dt>
                    <dd className="max-w-prose leading-relaxed break-words whitespace-pre-line">
                      <LinkedText>{text}</LinkedText>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">En qué creemos</h2>
            <p className="max-w-prose">
              Principios espirituales distintivos de los bautistas.
            </p>
            <div className="divide-y panel px-5">
              {church.data.principles.map(({ kind, title, verse, text }) => (
                <Fold
                  key={kind}
                  title={title}
                  summary={`Principio ${kind.toLowerCase()}. ${verse}`}
                >
                  {text}
                </Fold>
              ))}
            </div>
          </section>
        </>
      ) : church.error ? (
        <ErrorNotice
          error={church.error}
          onRetry={() => void church.refetch()}
        />
      ) : (
        <p role="status">Cargando…</p>
      )}
      <section className="max-w-prose space-y-4">
        <h2 className="text-xl font-semibold">Te acompañamos</h2>
        <p>
          Si vienes por primera vez, alguien puede recibirte y acompañarte. Para
          pedirlo necesitas una cuenta; si prefieres no crearla, búscanos en la
          entrada.
        </p>
        <Link
          to="/acompanamiento"
          className={buttonVariants({ variant: "secondary" })}
        >
          Quiero que me acompañen
        </Link>
      </section>
    </div>
  )
}
