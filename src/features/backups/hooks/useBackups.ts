import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  addDevice,
  askDevice,
  askPermit,
  cancelRequest,
  fetchBackups,
  fetchCopy,
  fetchHistory,
  forbidCopy,
  removeDevice,
  requestCopy,
  sendPermit,
} from "@/features/backups/api/backups"
import { confirmWithKey, createKey } from "@/features/backups/device"
import { today } from "@/lib/dates"
import { saveWhereChosen } from "@/lib/download"
import { queryKeys } from "@/lib/queries"

/** The code and the permit end by themselves: the page has to notice. */
const AGAIN = 30_000
/** Someone is looking at both screens. */
const SOON = 3_000

export const useBackups = () =>
  useQuery({
    queryKey: queryKeys.backups,
    queryFn: fetchBackups,
    refetchInterval: ({ state }) =>
      state.data?.request
        ? SOON
        : state.data?.codeUntil || state.data?.permitUntil
          ? AGAIN
          : false,
  })

export const useHistory = () =>
  useQuery({ queryKey: queryKeys.backupHistory, queryFn: fetchHistory })

function useChange<Input, Output>(change: (input: Input) => Promise<Output>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    // Also when it fails: the code or the permit may have ended.
    onSettled: () => {
      void client.invalidateQueries({ queryKey: queryKeys.backupHistory })
      return client.invalidateQueries({ queryKey: queryKeys.backups })
    },
  })
}

export const useAddDevice = () =>
  useChange(
    async ({
      person,
      ...body
    }: {
      person: string
      name: string
      signed: boolean
    }) =>
      addDevice({ ...body, ...(await createKey(await askDevice(), person)) })
  )

export const useRemoveDevice = () => useChange(removeDevice)

export const useAskApp = () => useChange(requestCopy)
export const useCancelRequest = () => useChange(cancelRequest)

export const usePermit = () =>
  useChange(async (on: boolean) =>
    on ? sendPermit(await confirmWithKey(await askPermit())) : forbidCopy()
  )

export const useDownloadCopy = () =>
  useChange<void, boolean>(() =>
    saveWhereChosen(`koinonia-respaldo-${today()}.p7m`, fetchCopy)
  )
