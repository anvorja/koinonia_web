import type { RouteObject } from "react-router"
import { AppLayout } from "@/app/AppLayout"
import { NotFoundPage } from "@/app/NotFoundPage"
import { RequireAuth } from "@/app/RequireAuth"
import { AgendaPage } from "@/features/agenda/pages/AgendaPage"
import { AssistantPage } from "@/features/assistant/pages/AssistantPage"
import { AssistantPanelPage } from "@/features/assistant/pages/AssistantPanelPage"
import { TrialPage } from "@/features/assistant/pages/TrialPage"
import { TrialsPage } from "@/features/assistant/pages/TrialsPage"
import { QuestionsPage } from "@/features/assistant/pages/QuestionsPage"
import { BackupHistoryPage } from "@/features/backups/pages/BackupHistoryPage"
import { BackupsPage } from "@/features/backups/pages/BackupsPage"
import { RetentionPage } from "@/features/retention/pages/RetentionPage"
import { SecondFactorPage } from "@/features/auth/pages/SecondFactorPage"
import { SignInPage } from "@/features/auth/pages/SignInPage"
import { ExportPage } from "@/features/exports/pages/ExportPage"
import { GroupMembersPage } from "@/features/groups/pages/GroupMembersPage"
import { EmergenciesPage } from "@/features/emergency/pages/EmergenciesPage"
import { EmergencyBoardPage } from "@/features/emergency/pages/EmergencyBoardPage"
import { GroupsPage } from "@/features/groups/pages/GroupsPage"
import { MeetingsPage } from "@/features/groups/pages/MeetingsPage"
import { OwnGroupsPage } from "@/features/groups/pages/OwnGroupsPage"
import { OwnHomePage } from "@/features/groups/pages/OwnHomePage"
import { ReviewGroupsPage } from "@/features/groups/pages/ReviewGroupsPage"
import { ReviewHomesPage } from "@/features/groups/pages/ReviewHomesPage"
import { HymnPage } from "@/features/hymnal/pages/HymnPage"
import { HymnalPage } from "@/features/hymnal/pages/HymnalPage"
import { HomePage } from "@/features/home/pages/HomePage"
import { LandingPage } from "@/features/home/pages/LandingPage"
import { IndicatorsPage } from "@/features/indicators/pages/IndicatorsPage"
import { InvitationPage } from "@/features/invitations/pages/InvitationPage"
import { InvitationsPage } from "@/features/invitations/pages/InvitationsPage"
import { LearningDeskPage } from "@/features/learning/pages/LearningDeskPage"
import { LearningPage } from "@/features/learning/pages/LearningPage"
import { MarketDeskPage } from "@/features/market/pages/MarketDeskPage"
import { MarketPage } from "@/features/market/pages/MarketPage"
import { ManualPage } from "@/features/manual/pages/ManualPage"
import { NearbyPage } from "@/features/nearby/pages/NearbyPage"
import { CompanyPage } from "@/features/newcomers/pages/CompanyPage"
import { CareDeskPage } from "@/features/care/pages/CareDeskPage"
import { CarePage } from "@/features/care/pages/CarePage"
import { NewcomersPage } from "@/features/newcomers/pages/NewcomersPage"
import { NoticeChoicesPage } from "@/features/notices/pages/NoticeChoicesPage"
import { NoticesPage } from "@/features/notices/pages/NoticesPage"
import { OfficePage } from "@/features/office/pages/OfficePage"
import { DataRequestsPage } from "@/features/people/pages/DataRequestsPage"
import { OwnDataPage } from "@/features/people/pages/OwnDataPage"
import { PrivacyPage } from "@/features/people/pages/PrivacyPage"
import { OwnPrayersPage } from "@/features/prayer/pages/OwnPrayersPage"
import { PrayerPage } from "@/features/prayer/pages/PrayerPage"
import { ReviewPrayersPage } from "@/features/prayer/pages/ReviewPrayersPage"
import { PolicyPage } from "@/features/privacy/pages/PolicyPage"
import { DeleteAccountPage } from "@/features/profile/pages/DeleteAccountPage"
import { ProfilePage } from "@/features/profile/pages/ProfilePage"
import { EventPage } from "@/features/publishing/pages/EventPage"
import { ManageChurchPage } from "@/features/publishing/pages/ManageChurchPage"
import { ManageAgendaPage } from "@/features/publishing/pages/ManageAgendaPage"
import { ManageWelcomePage } from "@/features/publishing/pages/ManageWelcomePage"
import { GuestsPage } from "@/features/publishing/pages/GuestsPage"
import { NewEventPage } from "@/features/publishing/pages/NewEventPage"
import { NewTextPage } from "@/features/publishing/pages/NewTextPage"
import { TextPage } from "@/features/publishing/pages/TextPage"
import { ImportPage } from "@/features/records/pages/ImportPage"
import { ImportsPage } from "@/features/records/pages/ImportsPage"
import { NewRecordPage } from "@/features/records/pages/NewRecordPage"
import { PersonFilePage } from "@/features/records/pages/PersonFilePage"
import { RecordsPage } from "@/features/records/pages/RecordsPage"
import { RolesPage } from "@/features/roles/pages/RolesPage"
import { CommunityPersonPage } from "@/features/safety/pages/CommunityPersonPage"
import { NewReportPage } from "@/features/safety/pages/NewReportPage"
import { ReportPage } from "@/features/safety/pages/ReportPage"
import { ReportsPage } from "@/features/safety/pages/ReportsPage"
import { SafetyPage } from "@/features/safety/pages/SafetyPage"
import { ResponsibilityPage } from "@/features/scopes/pages/ResponsibilityPage"
import { ScopesPage } from "@/features/scopes/pages/ScopesPage"
import { FamilyPage } from "@/features/family/pages/FamilyPage"
import { MinorsPage } from "@/features/family/pages/MinorsPage"
import { ContactsPage } from "@/features/talents/pages/ContactsPage"
import { OwnTalentsPage } from "@/features/talents/pages/OwnTalentsPage"
import { TalentReviewsPage } from "@/features/talents/pages/TalentReviewsPage"
import { TalentsPage } from "@/features/talents/pages/TalentsPage"
import { PlannerPage } from "@/features/planner/pages/PlannerPage"
import { CoveragePage } from "@/features/territory/pages/CoveragePage"
import { DistributionPage } from "@/features/territory/pages/DistributionPage"
import { DeliveryPage } from "@/features/sharing/pages/DeliveryPage"
import { SharingDeskPage } from "@/features/sharing/pages/SharingDeskPage"
import { SharingPage } from "@/features/sharing/pages/SharingPage"
import { StorePage } from "@/features/sharing/pages/StorePage"
import { WantedPage } from "@/features/sharing/pages/WantedPage"
import { SectorsPage } from "@/features/territory/pages/SectorsPage"
import { DeclarePage } from "@/features/verification/pages/DeclarePage"
import { ReviewPage } from "@/features/verification/pages/ReviewPage"
import { WaitingPage } from "@/features/verification/pages/WaitingPage"
import { ManageVisitsPage } from "@/features/visits/pages/ManageVisitsPage"
import { VisitsPage } from "@/features/visits/pages/VisitsPage"
import { PassengersPage } from "@/features/trips/pages/PassengersPage"
import { TripsPage } from "@/features/trips/pages/TripsPage"
import { ClearancesPage } from "@/features/volunteers/pages/ClearancesPage"
import { OrganizeServicePage } from "@/features/volunteers/pages/OrganizeServicePage"
import { VolunteerListPage } from "@/features/volunteers/pages/VolunteerListPage"
import { VolunteersPage } from "@/features/volunteers/pages/VolunteersPage"
import { WelcomePage } from "@/features/welcome/pages/WelcomePage"

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/ingresar", element: <SignInPage /> },
      { path: "/primeros-pasos", element: <WelcomePage /> },
      { path: "/agenda", element: <AgendaPage /> },
      { path: "/se-necesita", element: <WantedPage /> },
      { path: "/invitacion", element: <InvitationPage /> },
      { path: "/perfil", element: <ProfilePage /> },
      { path: "/privacidad", element: <PolicyPage /> },
      { path: "/borrar-cuenta", element: <DeleteAccountPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: "/inicio", element: <HomePage /> },
          { path: "/avisos", element: <NoticesPage /> },
          { path: "/avisos/preferencias", element: <NoticeChoicesPage /> },
          { path: "/responsabilidades/:id", element: <ResponsibilityPage /> },
          { path: "/perfil/datos", element: <OwnDataPage /> },
          { path: "/perfil/talentos", element: <OwnTalentsPage /> },
          { path: "/perfil/familia", element: <FamilyPage /> },
          { path: "/perfil/visitas", element: <VisitsPage /> },
          { path: "/perfil/acompanamiento", element: <CarePage /> },
          { path: "/administracion/acompanamiento", element: <CareDeskPage /> },
          { path: "/perfil/manual", element: <ManualPage /> },
          { path: "/administracion/menores", element: <MinorsPage /> },
          { path: "/administracion/visitas", element: <ManageVisitsPage /> },
          { path: "/himnario", element: <HymnalPage /> },
          { path: "/himnario/:page", element: <HymnPage /> },
          { path: "/oracion", element: <PrayerPage /> },
          { path: "/oracion/mias", element: <OwnPrayersPage /> },
          { path: "/administracion/oracion", element: <ReviewPrayersPage /> },
          { path: "/grupos", element: <GroupsPage /> },
          { path: "/grupos/mios", element: <OwnGroupsPage /> },
          { path: "/grupos/mi-casa", element: <OwnHomePage /> },
          { path: "/grupos/:id/personas", element: <GroupMembersPage /> },
          { path: "/grupos/:id/reuniones", element: <MeetingsPage /> },
          {
            path: "/administracion/propuestas",
            element: <ReviewGroupsPage />,
          },
          { path: "/administracion/planificar", element: <PlannerPage /> },
          { path: "/administracion/casas", element: <ReviewHomesPage /> },
          { path: "/administracion/comunas", element: <DistributionPage /> },
          { path: "/administracion/cobertura", element: <CoveragePage /> },
          {
            path: "/administracion/cobertura/sectores",
            element: <SectorsPage />,
          },
          { path: "/acompanamiento", element: <CompanyPage /> },
          {
            path: "/administracion/nuevos",
            element: <NewcomersPage />,
          },
          { path: "/voluntariado", element: <VolunteersPage /> },
          { path: "/donaciones", element: <SharingPage /> },
          { path: "/administracion/donaciones", element: <SharingDeskPage /> },
          { path: "/donaciones/inventario", element: <StorePage /> },
          { path: "/administracion/inventario", element: <StorePage /> },
          { path: "/donaciones/inventario/:id", element: <DeliveryPage /> },
          { path: "/emergencias", element: <EmergenciesPage /> },
          { path: "/emergencias/:id", element: <EmergencyBoardPage /> },
          { path: "/talleres", element: <LearningPage /> },
          { path: "/emprendimientos", element: <MarketPage /> },
          { path: "/asistente", element: <AssistantPage /> },
          { path: "/administracion/preguntas", element: <QuestionsPage /> },
          { path: "/administracion/respaldo", element: <BackupsPage /> },
          {
            path: "/administracion/historial-de-respaldos",
            element: <BackupHistoryPage />,
          },
          { path: "/administracion/borrados", element: <RetentionPage /> },
          {
            path: "/administracion/asistente",
            element: <AssistantPanelPage />,
          },
          {
            path: "/administracion/asistente/pruebas",
            element: <TrialsPage />,
          },
          {
            path: "/administracion/asistente/pruebas/:id",
            element: <TrialPage />,
          },
          {
            path: "/administracion/emprendimientos",
            element: <MarketDeskPage />,
          },
          { path: "/administracion/talleres", element: <LearningDeskPage /> },
          { path: "/transporte", element: <TripsPage /> },
          { path: "/transporte/:id", element: <PassengersPage /> },
          {
            path: "/administracion/voluntariado",
            element: <OrganizeServicePage />,
          },
          {
            path: "/administracion/voluntariado/:id",
            element: <VolunteerListPage />,
          },
          {
            path: "/administracion/autorizaciones",
            element: <ClearancesPage />,
          },
          { path: "/comunidad/cerca", element: <NearbyPage /> },
          { path: "/comunidad/talentos", element: <TalentsPage /> },
          { path: "/comunidad/contactos", element: <ContactsPage /> },
          { path: "/administracion/talentos", element: <TalentReviewsPage /> },
          { path: "/perfil/privacidad", element: <PrivacyPage /> },
          { path: "/perfil/seguridad", element: <SafetyPage /> },
          { path: "/perfil/seguridad/denunciar", element: <NewReportPage /> },
          { path: "/comunidad/personas/:id", element: <CommunityPersonPage /> },
          { path: "/administracion/denuncias", element: <ReportsPage /> },
          { path: "/administracion/denuncias/:id", element: <ReportPage /> },
          { path: "/segundo-factor", element: <SecondFactorPage /> },
          { path: "/verificacion", element: <DeclarePage /> },
          { path: "/administracion", element: <OfficePage /> },
          { path: "/administracion/roles", element: <RolesPage /> },
          {
            path: "/administracion/personas/:id",
            element: <PersonFilePage by="account" />,
          },
          { path: "/administracion/verificaciones", element: <WaitingPage /> },
          {
            path: "/administracion/verificaciones/:id",
            element: <ReviewPage />,
          },
          { path: "/administracion/fichas", element: <RecordsPage /> },
          { path: "/administracion/fichas/exportar", element: <ExportPage /> },
          { path: "/administracion/fichas/nueva", element: <NewRecordPage /> },
          {
            path: "/administracion/fichas/:id",
            element: <PersonFilePage by="record" />,
          },
          { path: "/administracion/cifras", element: <IndicatorsPage /> },
          { path: "/administracion/importar", element: <ImportsPage /> },
          { path: "/administracion/importar/:id", element: <ImportPage /> },
          {
            path: "/administracion/solicitudes",
            element: <DataRequestsPage />,
          },
          { path: "/administracion/agenda", element: <ManageAgendaPage /> },
          { path: "/administracion/agenda/nuevo", element: <NewEventPage /> },
          { path: "/administracion/agenda/:id", element: <EventPage /> },
          {
            path: "/administracion/agenda/:id/inscritos",
            element: <GuestsPage />,
          },
          { path: "/administracion/iglesia", element: <ManageChurchPage /> },
          {
            path: "/administracion/primeros-pasos",
            element: <ManageWelcomePage />,
          },
          {
            path: "/administracion/primeros-pasos/nuevo",
            element: <NewTextPage />,
          },
          {
            path: "/administracion/primeros-pasos/:slug",
            element: <TextPage />,
          },
          { path: "/administracion/grupos", element: <ScopesPage /> },
          {
            path: "/administracion/invitaciones",
            element: <InvitationsPage />,
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]
