import type { RouteObject } from "react-router"
import { AppLayout } from "@/app/AppLayout"
import { NotFoundPage } from "@/app/NotFoundPage"
import { RequireAuth } from "@/app/RequireAuth"
import { AgendaPage } from "@/features/agenda/pages/AgendaPage"
import { SignInPage } from "@/features/auth/pages/SignInPage"
import { HomePage } from "@/features/home/pages/HomePage"
import { LandingPage } from "@/features/home/pages/LandingPage"
import { InvitationPage } from "@/features/invitations/pages/InvitationPage"
import { InvitationsPage } from "@/features/invitations/pages/InvitationsPage"
import { ProfilePage } from "@/features/profile/pages/ProfilePage"
import { RolesPage } from "@/features/roles/pages/RolesPage"
import { WelcomePage } from "@/features/welcome/pages/WelcomePage"

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/ingresar", element: <SignInPage /> },
      { path: "/primeros-pasos", element: <WelcomePage /> },
      { path: "/agenda", element: <AgendaPage /> },
      { path: "/invitacion", element: <InvitationPage /> },
      { path: "/perfil", element: <ProfilePage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: "/inicio", element: <HomePage /> },
          { path: "/administracion/roles", element: <RolesPage /> },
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
