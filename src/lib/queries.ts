import { QueryClient } from "@tanstack/react-query"
import { ApiError } from "@/lib/api"

export const queryKeys = {
  session: ["session"],
  account: ["account"],
  secondFactor: ["second-factor"],
  retention: ["retention"],
  backups: ["backups"],
  backupHistory: ["backup-history"],
  events: ["events"],
  signUps: ["sign-ups"],
  welcome: ["welcome"],
  church: ["church"],
  managedChurch: ["managed-church"],
  churchGroup: ["church-group"],
  hymnal: ["hymnal"],
  managedEvents: ["managed-events"],
  managedTexts: ["managed-texts"],
  people: ["people"],
  audience: ["audience"],
  invitations: ["invitations"],
  scopes: ["scopes"],
  policy: ["policy"],
  privacy: ["privacy"],
  ownData: ["own-data"],
  records: ["records"],
  dataRequests: ["data-requests"],
  imports: ["imports"],
  indicators: ["indicators"],
  serviceSummary: ["service-summary"],
  exports: ["exports"],
  declarations: ["declarations"],
  ownDeclaration: ["own-declaration"],
  community: ["community"],
  ownReports: ["own-reports"],
  blocked: ["blocked"],
  reports: ["reports"],
  talents: ["talents"],
  talentReviews: ["talent-reviews"],
  contacts: ["contacts"],
  family: ["family"],
  minorCases: ["minor-cases"],
  manual: ["manual"],
  nearby: ["nearby"],
  visits: ["visits"],
  notices: ["notices"],
  noticeChoices: ["notice-choices"],
  prayers: ["prayers"],
  groups: ["groups"],
  volunteers: ["volunteers"],
  newcomers: ["newcomers"],
  trips: ["trips"],
  care: ["care"],
  emergency: ["emergency"],
  learning: ["learning"],
  market: ["market"],
  assistant: ["assistant"],
  sharing: ["sharing"],
  territory: ["territory"],
  planner: ["planner"],
} as const

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Only failures that can heal by themselves are repeated.
        retry: (attempts, error) =>
          attempts < 2 &&
          error instanceof ApiError &&
          (error.status === 0 || error.status >= 500),
      },
    },
  })
