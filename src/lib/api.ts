/** Error answered by the API. Decisions use the code; the message is for people. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: Record<string, string>

  constructor(
    status: number,
    code: string,
    message: string,
    details: Record<string, string> = {}
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.details = details
  }
}

const OFFLINE_MESSAGE =
  "No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo."
const FAILURE_MESSAGE =
  "Algo falló de nuestro lado. Inténtalo de nuevo en unos minutos."
// The backend always answers JSON. Without it, the page that covers an update answered in its place.
const UPDATING_MESSAGE =
  "Estamos actualizando Koinonía. Inténtalo de nuevo en uno o dos minutos."

function csrfToken() {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("XSRF-TOKEN="))
  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : ""
}

type Options = {
  method?: "GET" | "PATCH" | "POST" | "PUT" | "DELETE"
  body?: unknown
}

async function send(path: string, options: Options) {
  const { method = "GET", body } = options
  const isFile = body instanceof FormData
  const headers: Record<string, string> = { Accept: "application/json" }
  if (method !== "GET") {
    headers["X-XSRF-TOKEN"] = csrfToken()
    // For a file, the browser writes the type with its separator.
    if (!isFile) headers["Content-Type"] = "application/json"
  }

  try {
    return await fetch(path, {
      method,
      headers,
      credentials: "same-origin",
      body: isFile || body === undefined ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, "OFFLINE", OFFLINE_MESSAGE)
  }
}

async function failure(response: Response) {
  const content = await response.json().catch(() => null)
  return new ApiError(
    response.status,
    content?.code ?? "UNEXPECTED",
    content?.message ??
      (response.status === 503 ? UPDATING_MESSAGE : FAILURE_MESSAGE),
    content?.details
  )
}

export async function request<T>(
  path: string,
  options: Options = {}
): Promise<T> {
  const response = await send(path, options)
  if (response.status === 204) return null as T
  if (!response.ok) throw await failure(response)
  const content = await response.json().catch(() => null)
  if (content === null) throw await failure(response)
  return content as T
}

/** For an answer that is a file and not JSON. */
export async function requestFile(path: string, options: Options = {}) {
  const response = await send(path, options)
  if (!response.ok) throw await failure(response)
  return response.blob()
}
