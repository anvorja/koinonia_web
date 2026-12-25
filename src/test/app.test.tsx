import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RouterProvider, createMemoryRouter } from "react-router"
import { describe, expect, it, vi } from "vitest"
import { routes } from "@/app/routes"
import { THEME_KEY } from "@/lib/theme"
import { AuthProvider } from "@/providers/AuthProvider"
import { ThemeProvider } from "@/providers/ThemeProvider"
import { setDeviceTheme } from "./setup"

type Reply = [status: number, body: unknown]
const session = (authenticated: boolean): Reply => [
  200,
  { authenticated, csrfParameter: "_csrf", csrfToken: "t" },
]
const visitor = {
  displayName: null,
  verification: "NOT_STARTED",
  communityAccess: false,
  code: "4AB37C9D",
  roles: [],
  grantableRoles: [],
}
const pastor = {
  ...visitor,
  displayName: "Esteban",
  verification: "VERIFIED",
  roles: ["PASTOR"],
  grantableRoles: ["PASTOR", "SECRETARY", "GROUP_LEADER"],
}
const ana = {
  id: "a1",
  displayName: "Ana",
  code: "0000AAAA",
  verification: "VERIFIED",
  self: false,
  superAdmin: false,
  roles: [{ id: "r1", role: "SECRETARY", lastDay: "2099-01-04" }],
}
const people = "/api/v1/admin/accounts"
const service = {
  id: "1",
  title: "Culto de celebración",
  description: null,
  startsAt: "2099-01-04T14:00:00Z",
  endsAt: "2099-01-04T16:00:00Z",
  place: "Sede principal",
  audience: "PUBLIC",
}

function open(path: string, replies: Record<string, Reply>) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const [status, body] = replies[`${init?.method ?? "GET"} ${url}`] ?? [
      404,
      {},
    ]
    return new Response(status === 204 ? null : JSON.stringify(body), {
      status,
    })
  })
  vi.stubGlobal("fetch", fetchMock)
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <ThemeProvider>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
  return fetchMock
}

describe("appearance", () => {
  it("follows the device by default and keeps following it", async () => {
    const changeDevice = setDeviceTheme("light")
    open("/perfil", { "GET /bff/session": session(false) })
    expect(
      screen.getByRole("radio", { name: "Usar tema del dispositivo" })
    ).toBeChecked()
    expect(document.documentElement).toHaveClass("light")
    act(() => changeDevice("dark"))
    expect(document.documentElement).toHaveClass("dark")
    expect(await screen.findByText(/Ingresa para guardar/)).toBeVisible()
  })

  it("remembers the choice in this device without telling the server", async () => {
    const fetchMock = open("/perfil", { "GET /bff/session": session(false) })
    await userEvent.click(screen.getByRole("radio", { name: "Oscuro" }))
    expect(document.documentElement).toHaveClass("dark")
    expect(localStorage.getItem(THEME_KEY)).toBe("dark")
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(["/bff/session"])
    await userEvent.click(
      screen.getByRole("radio", { name: "Usar tema del dispositivo" })
    )
    expect(localStorage.getItem(THEME_KEY)).toBeNull()
    expect(document.documentElement).toHaveClass("light")
  })
})

describe("session", () => {
  it("sends anonymous people to the sign in page", async () => {
    open("/inicio", { "GET /bff/session": session(false) })
    expect(
      await screen.findByRole("heading", { name: "Ingresar" })
    ).toBeVisible()
  })

  it("treats an expired session as anonymous", async () => {
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [401, { code: "UNAUTHENTICATED", message: "x" }],
    })
    expect(
      await screen.findByRole("heading", { name: "Ingresar" })
    ).toBeVisible()
  })

  it("explains why a suspended account cannot continue", async () => {
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [
        403,
        { code: "ACCOUNT_NOT_ACTIVE", message: "Tu cuenta no está activa." },
      ],
    })
    expect(await screen.findByText("Tu cuenta no está activa.")).toBeVisible()
  })
})

describe("home", () => {
  it("asks a new visitor for a name and greets with it", async () => {
    const fetchMock = open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
      "GET /api/v1/events": [200, [service]],
      "PATCH /api/v1/me/profile": [200, { ...visitor, displayName: "Ana" }],
    })
    await userEvent.type(await screen.findByLabelText("Nombre visible"), "Ana")
    await userEvent.click(
      screen.getByRole("button", { name: "Guardar nombre" })
    )
    expect(
      await screen.findByRole("heading", { name: "Hola, Ana" })
    ).toBeVisible()
    const patch = fetchMock.mock.calls.find(([, o]) => o?.method === "PATCH")
    expect(patch?.[1]?.body).toBe('{"displayName":"Ana"}')
  })

  it("shows the server's explanation next to the field", async () => {
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
      "GET /api/v1/events": [200, []],
      "PATCH /api/v1/me/profile": [
        400,
        {
          code: "VALIDATION_FAILED",
          message: "Revisa",
          details: { displayName: "Escribe tu nombre." },
        },
      ],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Guardar nombre" })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Escribe tu nombre."
    )
    expect(screen.getByLabelText("Nombre visible")).toBeInvalid()
  })
})

describe("agenda", () => {
  it("shows events in the church's time", async () => {
    open("/agenda", {
      "GET /bff/session": session(false),
      "GET /api/v1/events": [200, [service]],
    })
    expect(await screen.findByText("Culto de celebración")).toBeVisible()
    expect(screen.getByText(/^9:00/)).toBeVisible()
    expect(
      screen.getByRole("heading", { name: /domingo.*4 de enero/i })
    ).toBeVisible()
  })

  it("offers to try again when it fails", async () => {
    const fetchMock = open("/agenda", {
      "GET /bff/session": session(false),
      "GET /api/v1/events": [500, { code: "INTERNAL_ERROR", message: "Falló" }],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Intentar de nuevo" })
    )
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.filter(([url]) => url === "/api/v1/events")
      ).toHaveLength(2)
    )
  })
})

describe("roles", () => {
  it("is not offered to people who cannot give roles", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
    })
    expect(
      await screen.findByText(/Tu cuenta no puede asignar roles/)
    ).toBeVisible()
    expect(fetchMock.mock.calls.some(([url]) => url.startsWith(people))).toBe(
      false
    )
  })

  it("is reached from the profile, which shows the person's roles", async () => {
    open("/perfil", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [ana]],
    })
    expect(await screen.findByText("Pastor")).toBeVisible()
    expect(screen.getByText("4AB37C9D")).toBeVisible()
    await userEvent.click(screen.getByRole("link", { name: "Asignar roles" }))
    expect(await screen.findByRole("heading", { name: "Ana" })).toBeVisible()
    expect(screen.getByText(/hasta el 4 de enero de 2099/)).toBeVisible()
  })

  it("offers only roles the person can receive and sends the choice", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [ana]],
      [`POST ${people}/a1/roles`]: [201, { id: "r2", role: "PASTOR" }],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Dar un rol a Ana" })
    )
    // Secretary is already hers and a group leader is named from the group.
    expect(
      screen.getAllByRole("option").map((option) => option.textContent)
    ).toEqual(["Pastor"])
    await userEvent.click(screen.getByRole("button", { name: "Dar este rol" }))
    await waitFor(() =>
      expect(screen.queryByLabelText("Rol")).not.toBeInTheDocument()
    )
    const post = fetchMock.mock.calls.find(([, o]) => o?.method === "POST")
    expect(post?.[1]?.body).toBe('{"role":"PASTOR","lastDay":null}')
  })

  it("asks before removing a role and explains a rejection", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [ana]],
      [`DELETE ${people}/a1/roles/r1`]: [
        403,
        { code: "ROLE_CHANGE_NOT_ALLOWED", message: "No tienes permiso." },
      ],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Quitar Secretaría" })
    )
    const removals = () =>
      fetchMock.mock.calls.filter(([, o]) => o?.method === "DELETE")
    expect(removals()).toHaveLength(0)
    await userEvent.click(screen.getByRole("button", { name: "Quitar rol" }))
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No tienes permiso."
    )
    expect(removals()).toHaveLength(1)
  })

  it("never lets people change their own roles", async () => {
    open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [{ ...ana, self: true }]],
    })
    expect(await screen.findByRole("heading", { name: /Ana/ })).toBeVisible()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("explains why a super administrator cannot be changed", async () => {
    open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [{ ...ana, superAdmin: true }]],
    })
    expect(await screen.findByText(/se define en el servidor/)).toBeVisible()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("searches once the person stops typing", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, []],
      [`GET ${people}?query=an%26`]: [200, [ana]],
    })
    await userEvent.type(
      await screen.findByLabelText("Buscar a una persona"),
      "an&"
    )
    expect(await screen.findByRole("heading", { name: "Ana" })).toBeVisible()
    const searches = fetchMock.mock.calls.filter(([url]) =>
      url.startsWith(people)
    )
    expect(searches).toHaveLength(2)
  })
})
