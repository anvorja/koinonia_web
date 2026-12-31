import type { Question } from "@/features/backups/api/backups"

/**
 * The lock of this computer, or of a phone that reads a QR code. The
 * fingerprint or the face stays in it: only an answer comes out.
 */

const CANCELLED = "No se confirmó. Inténtalo de nuevo."
const FAILED =
  "Este equipo no pudo confirmar. Prueba con tu celular o con otro navegador."

/** ES256, for most of them, and RS256, for Windows. */
const ALGORITHMS = [-7, -257]
const MINUTES_2 = 120_000

export const canConfirm = () =>
  "credentials" in navigator && "PublicKeyCredential" in window

const toBytes = (text: string) =>
  Uint8Array.from(
    atob(text.replaceAll("-", "+").replaceAll("_", "/")),
    (letter) => letter.charCodeAt(0)
  )

const toText = (data: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(data)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "")

const keys = (handles: string[]) =>
  handles.map((each) => ({ type: "public-key" as const, id: toBytes(each) }))

async function ask(action: () => Promise<Credential | null>) {
  try {
    const answer = await action()
    if (answer instanceof PublicKeyCredential) return answer
  } catch (error) {
    const { name } = error as Error
    if (name === "InvalidStateError")
      throw new Error("Este equipo ya está agregado.", { cause: error })
    if (name === "NotAllowedError" || name === "AbortError")
      throw new Error(CANCELLED, { cause: error })
  }
  throw new Error(FAILED)
}

export async function createKey(question: Question, person: string) {
  const { response } = await ask(() =>
    navigator.credentials.create({
      publicKey: {
        challenge: toBytes(question.challenge),
        rp: { id: question.site, name: "Koinonía" },
        user: {
          id: toBytes(question.account),
          name: person,
          displayName: person,
        },
        pubKeyCredParams: ALGORITHMS.map((alg) => ({
          type: "public-key",
          alg,
        })),
        excludeCredentials: keys(question.handles),
        authenticatorSelection: {
          residentKey: "preferred",
          userVerification: "required",
        },
        attestation: "none",
        timeout: MINUTES_2,
      },
    })
  )
  const created = response as AuthenticatorAttestationResponse
  const publicKey = created.getPublicKey()
  if (!publicKey) throw new Error(FAILED)
  return {
    clientData: toText(created.clientDataJSON),
    deviceData: toText(created.getAuthenticatorData()),
    publicKey: toText(publicKey),
    algorithm: created.getPublicKeyAlgorithm(),
  }
}

export async function confirmWithKey(question: Question) {
  const { rawId, response } = await ask(() =>
    navigator.credentials.get({
      publicKey: {
        challenge: toBytes(question.challenge),
        rpId: question.site,
        allowCredentials: keys(question.handles),
        userVerification: "required",
        timeout: MINUTES_2,
      },
    })
  )
  const answer = response as AuthenticatorAssertionResponse
  return {
    handle: toText(rawId),
    clientData: toText(answer.clientDataJSON),
    deviceData: toText(answer.authenticatorData),
    signature: toText(answer.signature),
  }
}
