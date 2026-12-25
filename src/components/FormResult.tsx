/** What happened with the last attempt to save, next to its button. */
export function FormResult({
  error,
  done,
}: {
  error: Error | null
  done?: string | false
}) {
  return (
    <>
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      <p role="status" className="font-medium empty:hidden">
        {done}
      </p>
    </>
  )
}
