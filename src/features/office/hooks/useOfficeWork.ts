import { useQuery } from "@tanstack/react-query"
import { useQuestions } from "@/features/assistant/hooks/useAssistant"
import { useCareDesk, useIncidents } from "@/features/care/hooks/useCare"
import { useMinorCases } from "@/features/family/hooks/useFamily"
import { useWaitingGroups } from "@/features/groups/hooks/useGroups"
import { useHomeDesk } from "@/features/groups/hooks/useHomes"
import { fetchOpenRequests } from "@/features/people/api/people"
import { useWaitingPrayers } from "@/features/prayer/hooks/usePrayers"
import { useManagedTexts } from "@/features/publishing/hooks/usePublishing"
import { useReports } from "@/features/safety/hooks/useReports"
import { useSharingWork } from "@/features/sharing/hooks/useSharing"
import { useLearningBoard } from "@/features/learning/hooks/useLearning"
import { useMarketBoard } from "@/features/market/hooks/useMarket"
import { useStoreAccess } from "@/features/sharing/hooks/useStore"
import { useTalentReviews } from "@/features/talents/hooks/useTalents"
import { useWaiting } from "@/features/verification/hooks/useDeclarations"
import { useNewcomers } from "@/features/newcomers/hooks/useNewcomers"
import { useOpenVisits } from "@/features/visits/hooks/useVisits"
import {
  useClearances,
  useServiceDesk,
} from "@/features/volunteers/hooks/useVolunteers"
import { useAuth } from "@/hooks/useAuth"
import { queryKeys } from "@/lib/queries"

/**
 * How much waits in each section. People who ask to be verified and reports come
 * in by themselves; the rest is read again when the window gets the focus.
 */
export function useOfficeWork(): Record<string, number> {
  const { account } = useAuth()
  const enabled = account?.verifiesPeople === true
  const requests = useQuery({
    queryKey: queryKeys.dataRequests,
    queryFn: fetchOpenRequests,
    enabled,
  })
  const waiting = useWaiting(enabled)
  const texts = useManagedTexts({ enabled: account?.approvesWelcome === true })
  const reports = useReports(false, account?.attendsReports === true)
  const talents = useTalentReviews(enabled)
  const minors = useMinorCases(enabled)
  const visits = useOpenVisits(enabled)
  const prayers = useWaitingPrayers(account?.reviewsPrayers === true)
  const groups = useWaitingGroups(account?.approvesGroups === true)
  const homes = useHomeDesk(account?.approvesGroups === true)
  const services = useServiceDesk(account?.organizesService === true)
  const clearances = useClearances(account?.clearsVolunteers === true)
  const newcomers = useNewcomers(account?.welcomesPeople === true)
  const care = useCareDesk(account?.caresAtHome === true)
  const incidents = useIncidents(account?.caresAtHome === true)
  const sharing = useSharingWork(account?.attendsNeeds === true)
  const store = useStoreAccess(account?.attendsNeeds === true)
  const market = useMarketBoard(account?.attendsNeeds === true)
  const questions = useQuestions(account?.attendsNeeds === true)
  const learning = useLearningBoard(account?.attendsNeeds === true)
  const unread = [
    ...(learning.data?.workshops ?? []),
    ...(learning.data?.mentors ?? []),
  ].filter(({ status, own }) => status === "WAITING" && !own)
  return {
    // Who only reads them has nothing to answer.
    "/administracion/casas": homes.data?.decides
      ? homes.data.offers.filter(
          ({ own, offer }) => !own && offer.status === "WAITING"
        ).length
      : 0,
    "/administracion/talleres": unread.length,
    "/administracion/preguntas": (questions.data ?? []).filter(
      ({ answer }) => answer === null
    ).length,
    "/administracion/emprendimientos": (market.data ?? []).filter(
      ({ status, own }) => status === "WAITING" && !own
    ).length,
    "/administracion/inventario": store.data?.waiting ?? 0,
    "/administracion/donaciones": sharing.data ?? 0,
    "/administracion/acompanamiento":
      (care.data?.cases.filter(
        ({ status, mine, talkPending }) =>
          status === "WAITING" || (mine && talkPending)
      ).length ?? 0) +
      (incidents.data?.filter(({ reviewedAt }) => !reviewedAt).length ?? 0),
    "/administracion/nuevos":
      newcomers.data?.cases.filter(({ waiting }) => waiting).length ?? 0,
    "/administracion/voluntariado":
      services.data?.services
        .filter(({ status }) => status === "OPEN")
        .reduce((sum, { waiting }) => sum + waiting, 0) ?? 0,
    "/administracion/autorizaciones":
      clearances.data?.waiting.filter(({ own }) => !own).length ?? 0,
    "/administracion/propuestas":
      groups.data?.filter(({ own }) => !own).length ?? 0,
    "/administracion/oracion":
      prayers.data?.filter(({ own }) => !own).length ?? 0,
    "/administracion/visitas":
      visits.data?.filter(({ status }) => status === "REQUESTED").length ?? 0,
    "/administracion/talentos": talents.data?.length ?? 0,
    "/administracion/menores":
      minors.data?.filter(({ status }) => status === "OPEN").length ?? 0,
    "/administracion/denuncias": reports.data?.length ?? 0,
    "/administracion/verificaciones": waiting.data?.length ?? 0,
    "/administracion/solicitudes": requests.data?.length ?? 0,
    "/administracion/primeros-pasos":
      texts.data?.filter(({ draft }) => draft).length ?? 0,
  }
}
