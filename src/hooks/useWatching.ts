import { useAuth } from "@/hooks/useAuth"
import { isTechnical } from "@/lib/people"

/**
 * Whether this account looks at the community without taking part. The server
 * shows it the same as everyone and refuses the rest; here the buttons go away.
 */
export function useWatching() {
  const { account } = useAuth()
  return isTechnical(account) && account?.secondFactorNeeded !== true
}
