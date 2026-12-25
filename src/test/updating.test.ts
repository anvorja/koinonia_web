import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { request } from "@/lib/api"
import { waitForService } from "@/updating/waitForService"

const answer = vi.fn<() => Promise<Response>>()
const say = vi.fn()
const go = vi.fn()
let stop = () => {}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal("fetch", answer)
  answer.mockResolvedValue(new Response("<html>", { status: 503 }))
})
afterEach(() => {
  stop()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

it("loads again the address that failed as soon as the service answers", async () => {
  stop = waitForService({ path: "/login/oauth2/code/koinonia", say, go })
  await vi.advanceTimersByTimeAsync(15_000)
  expect(go).not.toHaveBeenCalled()
  answer.mockResolvedValue(new Response("{}"))
  await vi.advanceTimersByTimeAsync(20_000)
  expect(go).toHaveBeenCalledExactlyOnceWith()
})

it("tells whoever was signing out that the session is still open", async () => {
  stop = waitForService({ path: "/logout", say, go })
  expect(say).toHaveBeenCalledWith(expect.stringContaining("Todavía no"))
  answer.mockResolvedValue(new Response("{}"))
  await vi.advanceTimersByTimeAsync(5_000)
  expect(go).toHaveBeenCalledExactlyOnceWith("/")
})

it("says so when it takes too long and keeps trying", async () => {
  answer.mockRejectedValue(new TypeError("offline"))
  stop = waitForService({ path: "/oauth2/authorization/koinonia", say, go })
  await vi.advanceTimersByTimeAsync(180_000)
  expect(say).toHaveBeenCalledExactlyOnceWith(
    expect.stringContaining("más de lo normal")
  )
  answer.mockResolvedValue(new Response("{}"))
  await vi.advanceTimersByTimeAsync(5_000)
  expect(go).toHaveBeenCalledOnce()
})

it("explains an update inside the app, but keeps the messages of the backend", async () => {
  await expect(request("/api/v1/events")).rejects.toThrow("actualizando")
  answer.mockResolvedValue(
    new Response('{"code":"X","message":"El correo no responde."}', {
      status: 503,
    })
  )
  await expect(request("/api/v1/events")).rejects.toThrow("El correo")
})
