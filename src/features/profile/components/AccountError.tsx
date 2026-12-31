import { ErrorNotice } from "@/components/QueryState"
import { Button } from "@/components/ui/button"
import { CLOSED_BY_OWNER } from "@/features/profile/api/profile"
import { useRecoverAccount } from "@/features/profile/hooks/useOwnClosure"
import { ApiError } from "@/lib/api"

/** Why the account could not be read. Who deleted their own may undo it. */
export function AccountError({
  error,
  onRetry,
}: {
  error: Error
  onRetry: () => void
}) {
  return error instanceof ApiError && error.code === CLOSED_BY_OWNER ? (
    <Recover message={error.message} />
  ) : (
    <ErrorNotice error={error} onRetry={onRetry} />
  )
}

function Recover({ message }: { message: string }) {
  const recover = useRecoverAccount()
  return (
    <section className="max-w-prose space-y-4 py-6">
      <h2 className="text-xl font-semibold">Tu cuenta se va a borrar</h2>
      <p>{message}</p>
      <Button
        variant="go"
        disabled={recover.isPending}
        onClick={() => recover.mutate()}
      >
        {recover.isPending ? "Recuperando…" : "Recuperar mi cuenta"}
      </Button>
      {recover.error && (
        <p role="alert" className="text-destructive">
          {recover.error.message}
        </p>
      )}
    </section>
  )
}
