import { useQuery } from "@tanstack/react-query"

const EVERY_FIVE_MINUTES = 300_000
const BUILT = /\/assets\/index-[\w-]+\.js/

/** Only a built page has this name, which changes with each version. */
const running = () =>
  document
    .querySelector('script[type="module"][src*="/assets/index-"]')
    ?.getAttribute("src")
    ?.match(BUILT)?.[0]

/**
 * A page that stays open keeps the version that it started with. It asks only
 * while it is in front, and a failure says nothing: it will ask again.
 */
export function useNewVersion() {
  const current = running()
  const { data: published } = useQuery({
    queryKey: ["published-version"],
    queryFn: async () => {
      const page = await fetch("/", { cache: "no-cache" })
      return (page.ok && (await page.text()).match(BUILT)?.[0]) || null
    },
    enabled: current !== undefined,
    refetchInterval: EVERY_FIVE_MINUTES,
    retry: false,
  })
  return Boolean(current && published && published !== current)
}
