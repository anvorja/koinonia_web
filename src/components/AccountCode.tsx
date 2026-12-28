import { useMutation } from "@tanstack/react-query"
import { Check, Copy } from "lucide-react"
import { useEffect } from "react"

const SHOWN_MS = 2500

/** The code of an account, with a button that takes it to the clipboard. */
export function AccountCode({ code }: { code: string }) {
  const { mutate, reset, isSuccess, isError } = useMutation({
    mutationFn: () => navigator.clipboard.writeText(code),
  })
  useEffect(() => {
    if (!isSuccess) return
    const timer = setTimeout(reset, SHOWN_MS)
    return () => clearTimeout(timer)
  }, [isSuccess, reset])
  const Icon = isSuccess ? Check : Copy
  return (
    <span>
      <span className="tabular-nums">{code}</span>
      <button
        type="button"
        aria-label={`Copiar el código ${code}`}
        title="Copiar el código"
        onClick={() => mutate()}
        className="-my-3 inline-grid size-11 place-items-center rounded-full align-middle text-link outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 desk:-my-2 desk:size-8"
      >
        <Icon aria-hidden className="size-4.5" />
      </button>
      <span role="status" className="text-sm font-medium text-link">
        {isSuccess && "Copiado"}
        {isError && "No se pudo copiar. Selecciónalo."}
      </span>
    </span>
  )
}
