import { Link, Navigate } from "react-router"
import { PageHeader } from "@/components/PageHeader"
import { QueryState } from "@/components/QueryState"
import { buttonVariants } from "@/components/ui/button"
import { EventList } from "@/features/agenda/components/EventList"
import { useEvents } from "@/features/agenda/hooks/useEvents"
import { SecondFactorNotice } from "@/features/auth/components/SecondFactorNotice"
import { EmergencyNotice } from "@/features/emergency/components/EmergencyNotice"
import { FamilyNotice } from "@/features/family/components/FamilyNotice"
import { pendingCode } from "@/features/invitations/pendingCode"
import { OfficeSummary } from "@/features/office/components/OfficeSummary"
import { ReviewRecordNotice } from "@/features/people/components/ReviewRecordNotice"
import { ProfileNameForm } from "@/features/profile/components/ProfileNameForm"
import { ContactsNotice } from "@/features/talents/components/ContactsNotice"
import { OfficeNotice } from "@/features/welcome/components/OfficeNotice"
import { RecognitionNotice } from "@/features/verification/components/RecognitionNotice"
import { AssignedVisitsNotice } from "@/features/visits/components/AssignedVisitsNotice"
import { WantedToday } from "@/features/sharing/components/WantedToday"
import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"
import { TechnicalNotice } from "@/app/TechnicalNotice"

export function HomePage() {
  const { account } = useAuth()
  const events = useEvents()
  if (isTechnical(account))
    return (
      <div className="space-y-12">
        <PageHeader
          title={account?.displayName ? `Hola, ${account.displayName}` : "Hola"}
        />
        <SecondFactorNotice />
        <OfficeNotice />
        <TechnicalNotice />
        {account?.verifiesPeople && <OfficeSummary />}
      </div>
    )
  // Signing in always ends here, also for those who came with an invitation.
  if (pendingCode()) return <Navigate to="/invitacion" replace />
  return (
    <div className="space-y-12">
      <PageHeader
        title={account?.displayName ? `Hola, ${account.displayName}` : "Hola"}
        description={
          account?.displayName
            ? "Qué bueno encontrarnos de nuevo."
            : "Te damos la bienvenida a Koinonía."
        }
      />
      <EmergencyNotice />
      <SecondFactorNotice />
      <OfficeNotice />
      <ReviewRecordNotice />
      <ContactsNotice />
      <FamilyNotice />
      <AssignedVisitsNotice />
      {!account?.displayName && (
        <section className="space-y-4 rounded-panel bg-secondary p-6">
          <h2 className="text-xl font-semibold">
            ¿Cómo quieres que te llamemos?
          </h2>
          <ProfileNameForm />
        </section>
      )}
      {!account?.communityAccess && !account?.secondFactorNeeded && (
        <RecognitionNotice />
      )}
      <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="space-y-6">
          <h2 className="text-2xl font-bold">Próximos encuentros</h2>
          <QueryState
            query={events}
            empty="Todavía no hay encuentros publicados."
          >
            {(items) => <EventList events={items.slice(0, 3)} />}
          </QueryState>
          <Link
            to="/agenda"
            className={buttonVariants({ variant: "secondary" })}
          >
            Ver toda la agenda
          </Link>
        </section>
        {!account?.communityAccess && !account?.secondFactorNeeded && (
          <section className="max-w-prose space-y-2">
            <h2 className="text-xl font-semibold">Todo a su tiempo</h2>
            <p>
              El directorio de la comunidad se abre cuando la iglesia confirma
              tu identidad. Mientras tanto puedes leer{" "}
              <Link
                to="/primeros-pasos"
                className="font-semibold text-secondary-foreground underline underline-offset-4"
              >
                Primeros Pasos
              </Link>{" "}
              y venir a los encuentros abiertos. Si te dieron un código,{" "}
              <Link
                to="/invitacion"
                className="font-semibold text-secondary-foreground underline underline-offset-4"
              >
                usa tu invitación
              </Link>
              .
            </p>
          </section>
        )}
        <div className="space-y-12">
          <section className="max-w-prose space-y-4">
            <h2 className="text-2xl font-bold">Te acompañamos</h2>
            <p>
              Si eres nuevo en la iglesia o vienes por primera vez, alguien
              puede recibirte y acompañarte.
            </p>
            <Link
              to="/acompanamiento"
              className={buttonVariants({ variant: "secondary" })}
            >
              Quiero que me acompañen
            </Link>
          </section>
          <section className="max-w-prose space-y-4">
            <h2 className="text-2xl font-bold">Himnario</h2>
            <p>
              Los himnos que cantamos los domingos, para buscarlos por número o
              título.
            </p>
            <Link
              to="/himnario"
              className={buttonVariants({ variant: "secondary" })}
            >
              Abrir el himnario
            </Link>
          </section>
          <section className="max-w-prose space-y-4">
            <h2 className="text-2xl font-bold">Oración</h2>
            <p>
              Escribe una petición y elige quién la lee: solo tú, los pastores o
              la comunidad.
            </p>
            <Link
              to="/oracion"
              className={buttonVariants({ variant: "secondary" })}
            >
              Ir a Oración
            </Link>
          </section>
          <section className="max-w-prose space-y-4">
            <h2 className="text-2xl font-bold">Asistente</h2>
            <p>
              Pregunta cómo usar Koinonía, a qué hora hay culto o quién ve tus
              datos.
            </p>
            <Link
              to="/asistente"
              className={buttonVariants({ variant: "secondary" })}
            >
              Hacer una pregunta
            </Link>
          </section>
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Grupos en hogares</h2>
              <p>
                Lee la Biblia y ora con otras personas en una casa de tu barrio.
                Puedes entrar a un grupo o proponer uno.
              </p>
              <Link
                to="/grupos"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ver los grupos
              </Link>
            </section>
          )}
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Voluntariado</h2>
              <p>
                Mira qué hace falta en los ministerios de la iglesia y ofrécete
                a servir.
              </p>
              <Link
                to="/voluntariado"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ver dónde servir
              </Link>
            </section>
          )}
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Talleres y mentorías</h2>
              <p>
                Aprende de otras personas o enseña lo que sabes. Todo es gratis.
              </p>
              <Link
                to="/talleres"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ver talleres y mentores
              </Link>
            </section>
          )}
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Emprendimientos y empleos</h2>
              <p>
                Conoce lo que hace la comunidad, o publica tu emprendimiento o
                un empleo.
              </p>
              <Link
                to="/emprendimientos"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ver anuncios
              </Link>
            </section>
          )}
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Transporte</h2>
              <p>
                Pide un cupo en el carro de alguien de la comunidad para ir a un
                encuentro.
              </p>
              <Link
                to="/transporte"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ver los viajes
              </Link>
            </section>
          )}
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Donaciones y préstamos</h2>
              <p>
                Da lo que ya no usas, pide lo que te hace falta y presta o pide
                prestado.
              </p>
              <Link
                to="/donaciones"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ver donaciones y préstamos
              </Link>
            </section>
          )}
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Cerca de Ti</h2>
              <p>
                Mira quién de la comunidad vive en tu cuadra o en tu barrio. En
                el mapa nadie ve la casa de nadie.
              </p>
              <Link
                to="/comunidad/cerca"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ver quién vive cerca
              </Link>
            </section>
          )}
          {account?.communityAccess && (
            <section className="max-w-prose space-y-4">
              <h2 className="text-2xl font-bold">Emergencias</h2>
              <p>
                Si pasa algo grave, aquí dices si estás bien, pides ayuda o la
                ofreces.
              </p>
              <Link
                to="/emergencias"
                className={buttonVariants({ variant: "secondary" })}
              >
                Ir a Emergencias
              </Link>
            </section>
          )}
          {account?.verifiesPeople && <OfficeSummary />}
        </div>
      </div>
      <WantedToday />
    </div>
  )
}
