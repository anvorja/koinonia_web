type Options = {
  /** Where the person was when the backend did not answer. */
  path: string
  say: (message: string) => void
  /** Without an address, loads again the one that failed. */
  go: (address?: string) => void
}

const EVERY_MS = 5_000
const LATE_AFTER = 36
const SIGN_OUT = "/logout"

/** Asks every few seconds whether the backend answers and then takes the person back. */
export function waitForService({ path, say, go }: Options) {
  // Signing out is a form: opening its address again would not send it.
  const signingOut = path === SIGN_OUT
  if (signingOut) {
    say(
      "Todavía no cerramos tu sesión. En uno o dos minutos volverás al inicio: ciérrala otra vez desde ahí."
    )
  }
  let attempts = 0
  const timer = setInterval(async () => {
    attempts += 1
    if (await answers()) {
      clearInterval(timer)
      if (signingOut || path === "/actualizando.html") go("/")
      else go()
    } else if (attempts === LATE_AFTER) {
      say(
        "Está tardando más de lo normal. Puedes dejar esta página abierta o volver más tarde."
      )
    }
  }, EVERY_MS)
  return () => clearInterval(timer)
}

async function answers() {
  try {
    const response = await fetch("/bff/session", { cache: "no-store" })
    return response.ok
  } catch {
    return false
  }
}
