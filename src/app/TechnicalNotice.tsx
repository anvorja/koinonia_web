/** The server closes the community to this account; here it says why. */
export function TechnicalNotice() {
  return (
    <section className="max-w-prose space-y-2 rounded-panel bg-secondary p-6">
      <h2 className="text-xl font-semibold">
        Esta cuenta es solo para administrar
      </h2>
      <p>
        No aparece ni participa en la comunidad, y no te pide dónde vives. Para
        participar, ingresa con tu cuenta personal.
      </p>
    </section>
  )
}
