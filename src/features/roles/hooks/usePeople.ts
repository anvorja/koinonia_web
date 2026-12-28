import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useDeferredText } from "@/features/roles/hooks/useDeferredText"
import { fetchPeople } from "@/features/roles/api/roles"
import { queryKeys } from "@/lib/queries"

/** The backend needs at least two letters; with less it shows who has a role. */
export function usePeople(text: string) {
  const typed = text.trim()
  const search = useDeferredText(typed.length < 2 ? "" : typed)
  const query = useQuery({
    queryKey: [...queryKeys.people, search],
    queryFn: () => fetchPeople(search),
    placeholderData: keepPreviousData,
  })
  return { query, searching: search !== "" }
}

/** The searches are counted, so it is not repeated just because the window gets the focus. */
export const usePersonByCode = (code: string) =>
  useQuery({
    queryKey: [...queryKeys.people, code],
    queryFn: () => fetchPeople(code),
    select: (found) => found.find((person) => person.code === code) ?? null,
    refetchOnWindowFocus: false,
  })
