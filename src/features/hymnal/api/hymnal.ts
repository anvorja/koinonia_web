import { request } from "@/lib/api"

export type Hymn = { number: number; title: string; page: number }

export type Hymnal = {
  /** Where the images are: only who signed in learns it. */
  folder: string
  pages: number
  hymns: Hymn[]
}

/** Null when this server has no hymnal. */
export async function fetchHymnal(): Promise<Hymnal | null> {
  const { folder } = await request<{ folder: string | null }>(
    "/api/v1/me/hymnal"
  )
  if (!folder) return null
  const index = await request<Omit<Hymnal, "folder">>(`${folder}/indice.json`)
  return { ...index, folder }
}

export const pageImage = ({ folder }: Hymnal, page: number) =>
  `${folder}/${String(page).padStart(3, "0")}.png`

/** What is read on a page: a hymn may also take the next ones, and two short ones may share it. */
export function hymnsOn({ hymns }: Hymnal, page: number) {
  const here = hymns.filter((each) => each.page === page)
  return here.length > 0
    ? here
    : hymns.filter((each) => each.page < page).slice(-1)
}
