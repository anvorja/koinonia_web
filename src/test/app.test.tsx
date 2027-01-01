import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { RouterProvider, createMemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { LinkedText } from "@/components/LinkedText"
import { dayAhead, today } from "@/lib/dates"
import {
  resumePasswordChange,
  returnAfterSignIn,
} from "@/features/auth/api/session"
import { routes } from "@/app/routes"
import { THEME_KEY } from "@/lib/theme"
import { AuthProvider } from "@/providers/AuthProvider"
import { ThemeProvider } from "@/providers/ThemeProvider"
import { setDeviceTheme } from "./setup"

// jsdom cannot draw. What the maps show is also in the list, and it is tested there.
vi.mock("@/features/nearby/map/createMap", () => ({
  loadStyle: () => Promise.reject(new Error("There is no WebGL here")),
}))

/**
 * Each page as its test left it, for who uses a keyboard or listens to the screen. jsdom draws nothing, so the
 * contrast is looked at in a browser.
 */
afterEach(async () => {
  if (!document.querySelector("h1, [role=dialog], [role=alertdialog]")) return
  const { violations } = await axe.run(document, {
    resultTypes: ["violations"],
    rules: { "color-contrast": { enabled: false } },
  })
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual(
    []
  )
})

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
  responsibilities: [],
  grantableRoles: [],
  verifiesPeople: false,
  suspendsPeople: false,
  closesAccounts: false,
  attendsReports: false,
  reviewsPrayers: false,
  approvesGroups: false,
  seesCoverage: false,
  seesWholeCity: false,
  organizesService: false,
  clearsVolunteers: false,
  welcomesPeople: false,
  caresAtHome: false,
  attendsNeeds: false,
  editsAgenda: false,
  editsChurch: false,
  writesWelcome: false,
  approvesWelcome: false,
  secondFactorNeeded: false,
}
const pastor = {
  ...visitor,
  displayName: "Esteban",
  verification: "VERIFIED",
  roles: ["PASTOR"],
  grantableRoles: ["PASTOR", "SECRETARY", "GROUP_LEADER"],
  verifiesPeople: true,
  suspendsPeople: true,
  attendsReports: true,
  reviewsPrayers: true,
  approvesGroups: true,
  seesCoverage: true,
  seesWholeCity: true,
  organizesService: true,
  clearsVolunteers: true,
  welcomesPeople: true,
  caresAtHome: true,
  attendsNeeds: true,
  editsAgenda: true,
  editsChurch: true,
  writesWelcome: true,
  approvesWelcome: true,
}
const ana = {
  id: "a1",
  displayName: "Ana",
  code: "0000AAAA",
  verification: "VERIFIED",
  self: false,
  superAdmin: false,
  suspended: false,
  suspension: null,
  closed: false,
  closure: null,
  roles: [
    {
      id: "r1",
      role: "SECRETARY",
      scopeId: null,
      scopeName: null,
      lastDay: "2099-01-04",
    },
  ],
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
  cancelled: false,
  open: false,
  spots: null,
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

describe("a page that stays open", () => {
  it.each([
    ["index-old.js", 0],
    ["index-new.js", 1],
  ])("tells about a new version only when %s is published", async (name, n) => {
    const built = document.createElement("script")
    built.type = "module"
    built.setAttribute("src", "/assets/index-old.js")
    // Out of the page it is not downloaded.
    vi.spyOn(document, "querySelector").mockReturnValue(built)
    const fetchMock = open("/perfil", {
      "GET /bff/session": session(false),
      "GET /": [200, `<script src="/assets/${name}"></script>`],
    })
    await screen.findByText(/Ingresa para guardar/)
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([url]) => url === "/")).toBe(true)
    )
    await act(async () => {})
    expect(
      screen.queryAllByRole("button", { name: "Actualizar la página" })
    ).toHaveLength(n)
    vi.restoreAllMocks()
  })
})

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

describe("who runs the platform looks at every section", () => {
  const boss = { ...visitor, displayName: "Kandres", roles: ["SUPER_ADMIN"] }
  const community = "/api/v1/community"
  const at = "2099-01-10T15:00:00Z"
  const shown: [path: string, api: string, body: unknown, text: string][] = [
    [
      "/voluntariado",
      "services",
      {
        need: "VERIFICATION",
        cleared: [],
        services: [
          {
            id: "s1",
            title: "Coro",
            ministry: "Alabanza",
            tasks: "Ensayar",
            needs: null,
            schedule: "Sábados",
            place: "Sede",
            capacity: 3,
            until: "2099-02-01",
            chat: null,
            risk: "NONE",
            endedWhy: null,
            leaders: ["Lucía"],
            spots: 2,
            receives: true,
            ended: null,
            status: null,
            leading: false,
            cleared: false,
          },
        ],
      },
      "Coro",
    ],
    [
      "/grupos",
      "groups",
      {
        need: "VERIFICATION",
        groups: [
          {
            id: "g1",
            name: "Grupo Limonar",
            zone: "Limonar",
            about: "Leemos",
            day: "THURSDAY",
            time: "19:30",
            leaders: ["Leo"],
            spots: 3,
            status: null,
            leading: false,
          },
        ],
      },
      "Grupo Limonar",
    ],
    [
      "/donaciones",
      "sharing",
      {
        gifts: [{ id: "x1", title: "Una silla", details: null }],
        things: [
          {
            id: "x2",
            title: "Una escalera",
            details: null,
            conditions: "Cuidarla",
            owner: "Luz",
            mine: false,
            taken: [],
          },
        ],
      },
      "Una escalera",
    ],
    [
      "/transporte",
      "trips",
      {
        need: "VERIFICATION",
        driving: false,
        events: [],
        trips: [
          {
            id: "t1",
            sector: "Meléndez",
            event: "Culto",
            eventStartsAt: at,
            leavesAt: at,
            note: null,
            driver: "Hugo",
            spots: 2,
            own: false,
            ended: null,
            receives: true,
            status: null,
            waiting: 0,
            inside: null,
            version: 1,
          },
        ],
      },
      "Desde Meléndez",
    ],
    [
      "/emergencias",
      "emergencies",
      {
        need: "VERIFICATION",
        mayOpen: false,
        open: [
          {
            id: "e1",
            title: "Creciente",
            zone: "Oriente",
            closedZones: null,
            bulletins: [],
            answer: null,
            offer: null,
          },
        ],
      },
      "Creciente",
    ],
    [
      "/talleres",
      "learning",
      {
        need: "VERIFICATION",
        office: false,
        mayTeachMinors: false,
        minors: [],
        workshops: [
          {
            id: "w1",
            title: "Panadería",
            startsAt: "2099-01-10T10:00:00",
            endsAt: "2099-01-10T12:00:00",
            capacity: 8,
            waiting: 0,
            place: "Sede",
            about: "Pan básico",
            host: "Nora",
            hostId: "a9",
            mine: false,
            minors: false,
            minorsNow: false,
            status: "PUBLISHED",
            answer: null,
            free: 3,
            open: true,
            seats: [],
            version: 1,
          },
        ],
        mentors: [
          {
            id: "a8",
            name: "Iván",
            areas: ["STUDY"],
            about: "Matemáticas",
            minors: false,
            free: 1,
          },
        ],
        offer: null,
        mentorings: [],
      },
      "Panadería",
    ],
    [
      "/emprendimientos",
      "market",
      {
        need: "VERIFICATION",
        office: false,
        own: [],
        applications: [],
        ads: [
          {
            id: "j1",
            kind: "JOB",
            title: "Auxiliar de bodega",
            details: "Medio tiempo",
            owner: "Raúl",
            ownerId: "a7",
            lastDay: null,
            link: null,
            place: null,
          },
        ],
      },
      "Auxiliar de bodega",
    ],
  ]
  const takesPart =
    /^(Ofrecer|Pedir|Postular|Inscribir|Lo necesito|Prestar|Donar|Proponer|Publicar|Estoy|Necesito|Quiero)/

  it.each(shown)("%s, without taking part", async (path, api, body, text) => {
    open(path, {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, boss],
      [`GET ${community}/${api}`]: [200, body],
    })
    expect(await screen.findByText(text)).toBeVisible()
    expect(screen.getByText(/Ves lo mismo que la comunidad/)).toBeVisible()
    const main = within(screen.getByRole("main"))
    for (const button of main.queryAllByRole("button"))
      expect(button).not.toHaveAccessibleName(takesPart)
    expect(main.queryByText(/primero danos permiso|verifica tu/)).toBeNull()
  })

  it("takes down what should not be there, with a reason", async () => {
    const [path, api, body] = shown[shown.length - 1]
    const fetchMock = open(path, {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, boss],
      [`GET ${community}/${api}`]: [200, body],
      "POST /api/v1/admin/market/ads/j1/removal": [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Quitar: Auxiliar de bodega" })
    )
    await userEvent.type(
      screen.getByLabelText("Por qué lo quitas"),
      "Pide dinero"
    )
    await userEvent.click(screen.getByRole("button", { name: "Quitar" }))
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.find(([, o]) => o?.method === "POST")?.[1]?.body
      ).toBe('{"reason":"Pide dinero"}')
    )
  })

  it("folds the menu by what someone comes to do", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("min-width"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    open("/voluntariado", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, boss],
      [`GET ${community}/services`]: [200, shown[0][2]],
    })
    const menu = within(
      await screen.findByRole("navigation", { name: "Principal" })
    )
    // The group of this page opens by itself, and an emergency is never folded.
    expect(
      await menu.findByRole("button", { name: "Servir y compartir" })
    ).toHaveAttribute("aria-expanded", "true")
    expect(menu.getByRole("link", { name: "Voluntariado" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(menu.getByRole("link", { name: "Emergencias" })).toBeVisible()
    await userEvent.click(menu.getByRole("button", { name: "Comunidad" }))
    expect(menu.getByRole("link", { name: "Talentos" })).toBeVisible()
    expect(
      menu.getByRole("button", { name: "Servir y compartir" })
    ).toHaveAttribute("aria-expanded", "false")
  })

  it("reaches all of them from the start", async () => {
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, boss],
    })
    const main = within(await screen.findByRole("main"))
    for (const [path] of shown)
      expect(
        (await main.findAllByRole("link")).some(
          (link) => link.getAttribute("href") === path
        )
      ).toBe(true)
  })
})

describe("deleting the own account", () => {
  const stopped = {
    code: "ACCOUNT_CLOSED_BY_OWNER",
    message: "Pediste borrar tu cuenta. Hasta ese día puedes recuperarla.",
  }

  it("asks for a word, stops at once and may be undone", async () => {
    const me: Reply = [200, visitor]
    const fetchMock = open("/perfil", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": me,
      "POST /api/v1/me/closure": [204, null],
      "DELETE /api/v1/me/closure": [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Borrar mi cuenta" })
    )
    const dialog = within(screen.getByRole("dialog"))
    const send = dialog.getByRole("button", { name: "Borrar mi cuenta" })
    expect(send).toBeDisabled()
    await userEvent.type(
      dialog.getByLabelText("Para confirmar, escribe BORRAR"),
      "borrar"
    )
    me[0] = 403
    me[1] = stopped
    await userEvent.click(send)
    expect(await screen.findByText(stopped.message)).toBeVisible()
    me[0] = 200
    me[1] = visitor
    await userEvent.click(
      screen.getByRole("button", { name: "Recuperar mi cuenta" })
    )
    expect(await screen.findByText("Tu nombre")).toBeVisible()
    const sent = fetchMock.mock.calls.map(([, o]) => o?.method)
    expect(sent).toEqual(expect.arrayContaining(["POST", "DELETE"]))
  })

  it("is offered to who comes back to any page", async () => {
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [403, stopped],
    })
    expect(
      await screen.findByRole("button", { name: "Recuperar mi cuenta" })
    ).toBeVisible()
  })

  it("is explained to anyone, as the app stores ask", async () => {
    open("/borrar-cuenta", { "GET /bff/session": session(false) })
    expect(
      await screen.findByRole("heading", {
        name: "Borrar tu cuenta de Koinonía",
      })
    ).toBeVisible()
    expect(screen.getByText(/Baja hasta «Borrar mi cuenta»/)).toBeVisible()
  })
})

describe("the email of the account", () => {
  it("is in the profile of who signed in", async () => {
    open("/perfil", {
      "GET /bff/session": [
        200,
        { ...(session(true)[1] as object), email: "ana@ejemplo.test" },
      ],
      "GET /api/v1/me": [200, visitor],
    })
    expect(await screen.findByText("ana@ejemplo.test")).toBeVisible()
    expect(screen.getByText("Correo con el que ingresas")).toBeVisible()
    expect(screen.queryByText("Tus roles")).toBeNull()
  })

  it.each([
    [null, "Por confirmar"],
    ["MEMBER", "Miembro"],
    ["NEWCOMER", "Nuevo congregante"],
  ])(
    "goes with the relation with the church (%s)",
    async (membership, said) => {
      open("/perfil", {
        "GET /bff/session": session(true),
        "GET /api/v1/me": [200, visitor],
        "GET /api/v1/me/data": [
          200,
          {
            personal: null,
            official: membership && { membership },
            requests: [],
          },
        ],
      })
      expect(await screen.findByText(said)).toBeVisible()
      expect(screen.getByText("Tu relación con la iglesia")).toBeVisible()
    }
  )
})

describe("an address that does not exist", () => {
  it("takes anonymous people to the public start page", async () => {
    open("/no-existe.png", { "GET /bff/session": session(false) })
    expect(
      await screen.findByRole("heading", { name: "No encontramos esta página" })
    ).toBeVisible()
    expect(document.title).toBe("No encontramos esta página | Koinonía")
    expect(
      screen.getByRole("link", { name: "Volver al inicio" })
    ).toHaveAttribute("href", "/")
  })

  it("takes whoever signed in to their own start page", async () => {
    open("/no-existe", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
    })
    await waitFor(() =>
      expect(
        screen.getByRole("link", { name: "Volver al inicio" })
      ).toHaveAttribute("href", "/inicio")
    )
  })
})

describe("the way back", () => {
  const signedIn = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, visitor] as Reply,
  }

  it.each([
    ["/perfil/privacidad", "/perfil"],
    ["/privacidad", "/perfil"],
    ["/perfil/seguridad/denunciar", "/perfil/seguridad"],
    ["/comunidad/personas/p1", "/comunidad/talentos"],
    ["/administracion/personas/p1", "/administracion/roles"],
    ["/administracion/agenda/nuevo", "/administracion/agenda"],
    ["/administracion/agenda/e1/inscritos", "/administracion/agenda"],
    ["/administracion/agenda", "/administracion"],
  ])("goes from %s up to %s", async (path, parent) => {
    open(path, signedIn)
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute(
        "href",
        parent
      )
    )
  })

  it("takes a visitor who reads the policy to the public start page", async () => {
    open("/privacidad", { "GET /bff/session": session(false) })
    expect(await screen.findByRole("link", { name: "Volver" })).toHaveAttribute(
      "href",
      "/"
    )
  })

  it("is not on the pages of the navigation", async () => {
    open("/agenda", signedIn)
    await screen.findByRole("heading", { level: 1 })
    expect(screen.queryByRole("link", { name: "Volver" })).toBeNull()
  })

  it("returns to the earlier page, whichever it was", async () => {
    open("/ingresar", { "GET /bff/session": session(false) })
    await userEvent.click(
      await screen.findByRole("link", { name: "Leer la política de datos" })
    )
    // The memory router of the tests does not count pages; the browser does.
    window.history.replaceState({ idx: 1 }, "")
    await userEvent.click(screen.getByRole("link", { name: "Volver" }))
    window.history.replaceState(null, "")
    expect(
      await screen.findByRole("heading", { name: "Ingresar" })
    ).toBeVisible()
  })
})

describe("the church", () => {
  it("gives the links of its answers ready to open", () => {
    render(
      <LinkedText>{"X: https://x.com/pibcali\nSolo doy enlaces."}</LinkedText>
    )
    expect(
      screen.getByRole("link", { name: "https://x.com/pibcali" })
    ).toHaveAttribute("href", "https://x.com/pibcali")
    expect(screen.getByText(/Solo doy enlaces/)).toBeVisible()
  })

  const church = {
    name: "Primera Iglesia Bautista de Cali",
    address: "Carrera 4 # 16-71, Cali",
    phone: "(602) 883 1196",
    whatsapp: "+57 318 707 0519",
    email: "iglesia@ejemplo.test",
    website: "https://pibcali.com/",
    networks: [
      { name: "Instagram", link: "https://www.instagram.com/pibcali" },
    ],
    pastor: "Richard E. Rodríguez",
    schedule: [
      { day: "Domingo", meetings: [{ name: "Culto unido", time: "10:30" }] },
    ],
    about: [{ title: "Historia", text: "En la ciudad desde 1948." }],
    office: {
      hours: [{ days: "Lunes a viernes", time: "8:00 a. m. a 12:00 p. m." }],
      closures: [
        {
          text: "La secretaría no atiende del 5 al 12 de enero de 2099.",
          reason: "Vacaciones",
          near: true,
        },
        {
          text: "La secretaría no atiende el lunes 6 de julio de 2099.",
          reason: "",
          near: false,
        },
      ],
      closed: false,
    },
    principles: [
      {
        kind: "Bíblico",
        title: "La autoridad de la Biblia",
        verse: "2 Timoteo 3:15-16",
        text: "Es nuestra última regla de fe y práctica.",
      },
    ],
  }
  const link = "https://chat.whatsapp.com/invitacion"

  it("says when it meets, how to reach it and what it believes", async () => {
    const fetchMock = open("/primeros-pasos", {
      "GET /bff/session": session(false),
      "GET /api/v1/welcome/contents": [200, []],
      "GET /api/v1/welcome/church": [200, church],
    })
    expect(await screen.findByText("Culto unido")).toBeVisible()
    expect(screen.getByRole("link", { name: /883 1196/ })).toHaveAttribute(
      "href",
      "tel:+576028831196"
    )
    expect(screen.getByRole("link", { name: /707 0519/ })).toHaveAttribute(
      "href",
      "https://wa.me/573187070519"
    )
    expect(screen.getByRole("link", { name: "Instagram" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/pibcali"
    )
    expect(
      screen.getByText("Principio bíblico. 2 Timoteo 3:15-16")
    ).toBeVisible()
    expect(screen.getByText("Lunes a viernes")).toBeVisible()
    expect(screen.getByText(/lunes 6 de julio/)).toBeVisible()
    expect(screen.getByText("En la ciudad desde 1948.")).toBeVisible()
    expect(screen.queryByText("Pedir entrar al grupo")).toBeNull()
    expect(
      fetchMock.mock.calls.some(([url]) => url.includes("church-group"))
    ).toBe(false)
  })

  it("tells at home only the closures that are near", async () => {
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
      "GET /api/v1/welcome/church": [200, church],
    })
    expect(await screen.findByText(/del 5 al 12 de enero/)).toBeVisible()
    expect(screen.getByText("Vacaciones")).toBeVisible()
    expect(screen.queryByText(/lunes 6 de julio/)).toBeNull()
  })

  const sent = (fetchMock: ReturnType<typeof open>, method: string) =>
    fetchMock.mock.calls
      .filter(([, init]) => init?.method === method)
      .map(([url, init]) => [url, JSON.parse(init?.body as string) as unknown])
  const managed = "/api/v1/admin/church"
  const written = {
    texts: [
      {
        topic: "LIVE",
        title: "Culto en vivo",
        text: "",
        version: 0,
        changedAt: null,
      },
    ],
    hours: [{ day: "MONDAY", opens: "08:00:00", closes: "12:00:00" }],
    closures: [
      {
        id: "c1",
        from: "2099-01-05",
        to: "2099-01-12",
        reason: "",
        text: "La secretaría no atiende del 5 al 12 de enero de 2099.",
      },
    ],
  }
  const secretary = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [
      200,
      { ...visitor, roles: ["SECRETARY"], editsChurch: true },
    ],
    [`GET ${managed}`]: [200, written],
  } satisfies Record<string, Reply>

  it("lets the office say when it attends", async () => {
    const mock = open("/administracion/iglesia", {
      ...secretary,
      [`PUT ${managed}/office-hours`]: [204, null],
    })
    const user = userEvent.setup()
    await user.click(await screen.findByLabelText("Martes"))
    await user.click(
      screen.getByRole("button", { name: "Agregar otra jornada el martes" })
    )
    await user.click(screen.getByRole("button", { name: "Guardar el horario" }))
    expect(await screen.findByText(/Horario publicado/)).toBeVisible()
    expect(sent(mock, "PUT")[0][1]).toEqual({
      hours: [
        { day: "MONDAY", opens: "08:00", closes: "12:00" },
        { day: "TUESDAY", opens: "08:00", closes: "12:00" },
        { day: "TUESDAY", opens: "14:00", closes: "17:00" },
      ],
    })
    await user.click(
      screen.getByRole("button", { name: "Copiar de martes a viernes" })
    )
    await user.click(screen.getByRole("button", { name: "Guardar el horario" }))
    await waitFor(() => expect(sent(mock, "PUT")).toHaveLength(2))
    expect(sent(mock, "PUT")[1][1]).toEqual({
      hours: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"].map(
        (day) => ({ day, opens: "08:00", closes: "12:00" })
      ),
    })
  })

  it("lets the office tell that it will not attend, and take it back", async () => {
    const mock = open("/administracion/iglesia", {
      ...secretary,
      [`POST ${managed}/closures`]: [201, { id: "c2" }],
      [`DELETE ${managed}/closures/c1`]: [204, null],
    })
    const user = userEvent.setup()
    await user.click(
      await screen.findByRole("button", {
        name: "Avisar que no habrá atención",
      })
    )
    fireEvent.change(screen.getByLabelText("Primer día sin atención"), {
      target: { value: "2099-03-02" },
    })
    await user.type(screen.getByLabelText("Motivo (opcional)"), "Vacaciones")
    await user.click(screen.getByRole("button", { name: "Publicar el aviso" }))
    expect(await screen.findByText(/Aviso publicado/)).toBeVisible()
    expect(sent(mock, "POST")[0][1]).toEqual({
      from: "2099-03-02",
      to: "2099-03-02",
      reason: "Vacaciones",
    })
    await user.click(screen.getByRole("button", { name: "Quitar" }))
    await user.click(screen.getByRole("button", { name: "Sí, quitarlo" }))
    expect(await screen.findByText("Quitamos el aviso.")).toBeVisible()
  })

  it("lets the office change a text and says when someone was faster", async () => {
    const mock = open("/administracion/iglesia", {
      ...secretary,
      [`PUT ${managed}/texts/LIVE`]: [
        409,
        { code: "X", message: "Otra persona acaba de cambiarlo." },
      ],
    })
    const user = userEvent.setup()
    await user.click(
      await screen.findByRole("button", { name: "Cambiar Culto en vivo" })
    )
    await user.type(screen.getByLabelText("Culto en vivo"), "Por YouTube")
    await user.click(screen.getByRole("button", { name: "Guardar y publicar" }))
    expect(await screen.findByText(/Otra persona/)).toBeVisible()
    expect(sent(mock, "PUT")[0][1]).toEqual({ text: "Por YouTube", version: 0 })
  })

  it("keeps its data closed to who may not change them", async () => {
    open("/administracion/iglesia", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
    })
    expect(
      await screen.findByText(/Tu cuenta no cambia los datos de la iglesia/)
    ).toBeVisible()
  })

  it.each([
    ["shows its group to who signed in", visitor, true],
    [
      "keeps who runs the platform out of its group",
      { ...visitor, roles: ["SUPER_ADMIN"] },
      false,
    ],
  ])("%s", async (_, account, shown) => {
    open("/primeros-pasos", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, account],
      "GET /api/v1/welcome/contents": [200, []],
      "GET /api/v1/welcome/church": [200, church],
      "GET /api/v1/me/church-group": [200, { link }],
    })
    await screen.findByText("Culto unido")
    if (shown) {
      expect(
        await screen.findByRole("link", { name: "Pedir entrar al grupo" })
      ).toHaveAttribute("href", link)
      expect(
        screen.getByRole("link", { name: "Escribir a los pastores" })
      ).toHaveAttribute("href", "/oracion/mias")
    } else {
      expect(screen.queryByText("Pedir entrar al grupo")).toBeNull()
      await waitFor(() =>
        expect(screen.queryByText("Hablar con un pastor")).toBeNull()
      )
    }
  })
})

describe("hymnal", () => {
  const folder = "/himnario/secreta"
  const replies: Record<string, Reply> = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, visitor],
    "GET /api/v1/me/hymnal": [200, { folder }],
    [`GET ${folder}/indice.json`]: [
      200,
      {
        pages: 4,
        hymns: [
          { number: 1, title: "Primero", page: 1 },
          { number: 2, title: "¡Oh, Canción!", page: 2 },
          { number: 12, title: "Doce", page: 4 },
          { number: 13, title: "Trece", page: 4 },
        ],
      },
    ],
  }
  const titles = () =>
    screen
      .queryAllByRole("link")
      .map((each) => each.textContent)
      .filter((text) => /^\d/.test(text ?? ""))

  it("finds a hymn by its number or its title", async () => {
    open("/himnario", replies)
    const search = await screen.findByLabelText("Buscar por número o título")
    expect(titles()).toHaveLength(4)
    await userEvent.type(search, "1")
    expect(titles()).toEqual(["1Primero", "12Doce", "13Trece"])
    await userEvent.clear(search)
    await userEvent.type(search, "oh cancion")
    expect(titles()).toEqual(["2¡Oh, Canción!"])
    await userEvent.click(screen.getByRole("link", { name: /Canción/ }))
    expect(await screen.findByRole("img", { name: /Canción/ })).toHaveAttribute(
      "src",
      `${folder}/002.png`
    )
  })

  it("turns the pages and enlarges them", async () => {
    open("/himnario/2", replies)
    const next = await screen.findByRole("button", { name: "Siguiente" })
    await userEvent.click(next)
    // The same hymn goes on.
    expect(
      screen.getByRole("heading", { name: "2. ¡Oh, Canción!" })
    ).toBeVisible()
    await userEvent.keyboard("{ArrowRight}")
    expect(
      await screen.findByRole("heading", { name: "12. Doce / 13. Trece" })
    ).toBeVisible()
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled()
    await userEvent.click(screen.getByRole("button", { name: "Ampliar" }))
    expect(screen.getByRole("button", { name: "Reducir" })).toBeVisible()
  })

  it("says so when it is not published", async () => {
    open("/himnario", {
      ...replies,
      "GET /api/v1/me/hymnal": [200, { folder: null }],
    })
    expect(await screen.findByText(/todavía no está publicado/)).toBeVisible()
  })
})

describe("home", () => {
  it("asks a new visitor for a name and greets with it", async () => {
    const fetchMock = open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
      "GET /api/v1/events?cancelled=true": [200, [service]],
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
      "GET /api/v1/events?cancelled=true": [200, []],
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
      "GET /api/v1/events?cancelled=true": [200, [service]],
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
      "GET /api/v1/events?cancelled=true": [
        500,
        { code: "INTERNAL_ERROR", message: "Falló" },
      ],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Intentar de nuevo" })
    )
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.filter(([url]) => url.startsWith("/api/v1/events"))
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
    await userEvent.click(
      screen.getByRole("link", { name: /^Personas y roles/ })
    )
    expect(await screen.findByRole("heading", { name: "Ana" })).toBeVisible()
    expect(screen.getByText("Relación por confirmar")).toBeVisible()
    expect(screen.getByText(/hasta el 4 de enero de 2099/)).toBeVisible()
    expect(screen.queryByText(/eres el superadministrador/)).toBeNull()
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
    // Secretary is already hers; a group leader is for one group, so it stays.
    expect(
      screen.getAllByRole("option").map((option) => option.textContent)
    ).toEqual(["Pastor", "Líder de grupo"])
    await userEvent.click(screen.getByRole("button", { name: "Dar este rol" }))
    await waitFor(() =>
      expect(screen.queryByLabelText("Rol")).not.toBeInTheDocument()
    )
    const post = fetchMock.mock.calls.find(([, o]) => o?.method === "POST")
    expect(post?.[1]?.body).toBe(
      '{"role":"PASTOR","scopeId":null,"lastDay":null}'
    )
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
    expect(screen.getAllByRole("button")).toEqual([
      screen.getByRole("button", { name: "Copiar el código 0000AAAA" }),
    ])
  })

  it("explains why a super administrator cannot be changed", async () => {
    open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [{ ...ana, superAdmin: true }]],
    })
    expect(await screen.findByText(/se define en el servidor/)).toBeVisible()
    expect(screen.getAllByRole("button")).toEqual([
      screen.getByRole("button", { name: "Copiar el código 0000AAAA" }),
    ])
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

  it("gives a role from the file of the person, and copies their code", async () => {
    const writeText = vi.fn(async () => {})
    const fetchMock = open("/administracion/fichas/r1", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      "GET /api/v1/admin/records/r1": [
        200,
        {
          recordId: "r1",
          displayName: "Ana",
          code: "0000AAAA",
          self: false,
          contact: null,
          official: null,
          history: [],
        },
      ],
      [`GET ${people}?query=0000AAAA`]: [200, [ana]],
      [`POST ${people}/a1/roles`]: [201, { id: "r2", role: "PASTOR" }],
    })
    expect(await screen.findByText("Secretaría")).toBeVisible()
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(writeText)
    await user.click(
      screen.getByRole("button", { name: "Copiar el código 0000AAAA" })
    )
    expect(await screen.findByText("Copiado")).toBeVisible()
    expect(writeText).toHaveBeenCalledWith("0000AAAA")
    await user.click(screen.getByRole("button", { name: "Dar un rol" }))
    await user.click(screen.getByRole("button", { name: "Dar este rol" }))
    await waitFor(() =>
      expect(screen.queryByLabelText("Rol")).not.toBeInTheDocument()
    )
    expect(
      fetchMock.mock.calls.filter(([, o]) => o?.method === "POST")
    ).toHaveLength(1)
  })

  it("says why someone cannot receive a role yet", async () => {
    open("/administracion/personas/a1", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      "GET /api/v1/admin/accounts/a1/record": [
        200,
        {
          recordId: null,
          displayName: "Ana",
          code: "0000AAAA",
          self: false,
          contact: null,
          official: null,
          history: [],
        },
      ],
      [`GET ${people}?query=0000AAAA`]: [
        200,
        [{ ...ana, verification: "NOT_STARTED", roles: [] }],
      ],
    })
    expect(await screen.findByText(/no está verificada/)).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Dar un rol" })
    ).not.toBeInTheDocument()
  })
})

describe("invitations", () => {
  const admin = "/api/v1/admin/invitations"
  const code = "ABCD-1234-EFGH-5678"
  const rosa = {
    id: "i1",
    invitee: "Rosa Lara",
    status: "PENDING",
    expiresAt: "2099-01-04T14:00:00Z",
    createdBy: { displayName: "Esteban", code: "0000BBBB" },
    usedBy: null,
  }
  const signedIn = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, visitor] as Reply,
  }

  it("keeps the code of the link while the person signs in", async () => {
    vi.stubGlobal("location", { ...window.location, assign: vi.fn() })
    open(`/invitacion#${code}`, { "GET /bff/session": session(false) })
    await userEvent.click(
      await screen.findByRole("button", { name: "Continuar" })
    )
    expect(window.location.assign).toHaveBeenCalledWith(
      "/oauth2/authorization/koinonia"
    )
    cleanup()
    open("/inicio", signedIn)
    expect(await screen.findByLabelText("Código de invitación")).toHaveValue(
      code
    )
    // It is forgotten right after the screen shows it.
    await waitFor(() => expect(sessionStorage).toHaveLength(0))
  })

  it("never uses an invitation without asking, and then opens the community", async () => {
    const fetchMock = open(`/invitacion#${code}`, {
      ...signedIn,
      "POST /api/v1/me/invitation": [
        200,
        { ...visitor, verification: "VERIFIED", communityAccess: true },
      ],
    })
    const button = await screen.findByRole("button", {
      name: "Usar invitación",
    })
    const uses = () =>
      fetchMock.mock.calls.filter(([, o]) => o?.method === "POST")
    expect(uses()).toHaveLength(0)
    await userEvent.click(button)
    expect(
      await screen.findByRole("heading", {
        name: "Ya eres parte de la comunidad",
      })
    ).toBeVisible()
    expect(uses()[0][1]?.body).toBe(`{"code":"${code}"}`)
  })

  it("explains why a code does not work", async () => {
    open("/invitacion", {
      ...signedIn,
      "POST /api/v1/me/invitation": [
        422,
        {
          code: "INVITATION_NOT_VALID",
          message: "Esta invitación no es válida.",
        },
      ],
    })
    await userEvent.type(
      await screen.findByLabelText("Código de invitación"),
      "nada"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Usar invitación" })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent(/no es válida/)
  })

  it("shows the link once and lists what happened with each one", async () => {
    open("/administracion/invitaciones", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${admin}`]: [
        200,
        [
          rosa,
          {
            ...rosa,
            id: "i2",
            invitee: "Luis",
            status: "USED",
            usedBy: { displayName: "Lucho", code: "0000CCCC" },
          },
        ],
      ],
      [`POST ${admin}`]: [201, { ...rosa, code }],
    })
    expect(
      await screen.findByText("La usó Lucho, código 0000CCCC.")
    ).toBeVisible()
    expect(
      screen.getAllByRole("button", { name: /Cancelar la invitación/ })
    ).toHaveLength(1)
    await userEvent.type(screen.getByLabelText("¿Para quién es?"), "Rosa Lara")
    await userEvent.click(
      screen.getByRole("button", { name: "Crear invitación" })
    )
    expect(
      await screen.findByText(new RegExp(`/invitacion#${code}$`))
    ).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Ya la envié" }))
    expect(screen.queryByText(code)).not.toBeInTheDocument()
  })

  it("is closed to people who do not verify others", async () => {
    const fetchMock = open("/administracion/invitaciones", signedIn)
    expect(await screen.findByText(/Tu cuenta no puede invitar/)).toBeVisible()
    expect(fetchMock.mock.calls.some(([url]) => url === admin)).toBe(false)
  })

  it("withdraws a verification only over people whose roles one manages", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [
        200,
        [
          ana,
          {
            ...ana,
            id: "t1",
            displayName: "Tomás",
            roles: [{ id: "r9", role: "TECHNICAL_ADMIN", lastDay: null }],
          },
        ],
      ],
      [`PUT ${people}/a1/verification`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Más opciones de Ana" })
    )
    await userEvent.click(
      await screen.findByRole("button", {
        name: "Retirar la verificación de Ana",
      })
    )
    expect(
      screen.queryByRole("button", { name: /verificación de Tomás/ })
    ).not.toBeInTheDocument()
    await userEvent.click(
      screen.getByRole("button", { name: "Retirar verificación" })
    )
    await waitFor(() => {
      const put = fetchMock.mock.calls.find(([, o]) => o?.method === "PUT")
      expect(put?.[1]?.body).toBe('{"verified":false}')
    })
  })
})

describe("office on a large screen", () => {
  const locked = {
    ...pastor,
    grantableRoles: [],
    verifiesPeople: false,
    suspendsPeople: false,
    closesAccounts: false,
    secondFactorNeeded: true,
  }

  it("shows what waits for the second factor instead of hiding it", async () => {
    setDeviceTheme("light", true)
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, locked],
      "GET /api/v1/events?cancelled=true": [200, []],
    })
    await userEvent.click(
      await screen.findByRole("button", {
        name: /Fichas y datos.*falta confirmar/,
      })
    )
    expect(
      screen.getByRole("link", { name: /Fichas.*falta confirmar/ })
    ).toBeVisible()
    expect(screen.getByText(/Se abrirán/)).toBeVisible()
    expect(screen.getByRole("button", { name: /Esteban/ })).toBeVisible()
  })

  it("counts what waits for an answer", async () => {
    setDeviceTheme("light", true)
    open("/administracion", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      "GET /api/v1/admin/import-jobs": [200, []],
      "GET /api/v1/admin/data-requests": [
        200,
        [
          {
            id: "q1",
            accountId: "a1",
            displayName: "Ana",
            code: "0000AAAA",
            kind: "CORRECTION",
            message: "Mi fecha está mal",
            createdAt: "2026-12-25T12:00:00Z",
          },
        ],
      ],
    })
    expect(await screen.findByText("Mi fecha está mal")).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: /Fichas y datos.*1 por atender/ })
    )
    expect(
      screen.getByRole("link", {
        name: /Solicitudes sobre datos.*1 por atender/,
      })
    ).toBeVisible()
    // Opening another group closes this one.
    await userEvent.click(screen.getByRole("button", { name: /^Cuidado/ }))
    expect(
      screen.queryByRole("link", { name: /Solicitudes sobre datos/ })
    ).toBeNull()
  })

  it("has no groups for who sees only a few sections", async () => {
    setDeviceTheme("light", true)
    open("/inicio", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [
        200,
        {
          ...visitor,
          verification: "VERIFIED",
          roles: ["CHURCH_ADMIN"],
          grantableRoles: ["GROUP_LEADER"],
          secondFactorNeeded: false,
        },
      ],
      "GET /api/v1/events?cancelled=true": [200, []],
    })
    expect(
      await screen.findByRole("link", { name: "Personas y roles" })
    ).toBeVisible()
    expect(screen.queryByRole("button", { name: "Roles y grupos" })).toBeNull()
  })
})

describe("what waits in the office", () => {
  it("counts new verifications and reports without touching the page", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const one = {
        accountId: "a1",
        legalName: "Ana Prueba",
        displayName: "Ana",
        code: "0000AAAA",
        sentAt: "2026-12-26T15:00:00Z",
      }
      const replies: Record<string, Reply> = {
        "GET /bff/session": session(true),
        "GET /api/v1/me": [200, pastor],
        "GET /api/v1/admin/declarations": [200, []],
        "GET /api/v1/admin/reports": [200, []],
      }
      const fetchMock = open("/inicio", replies)
      expect(await screen.findByText("Todo está al día.")).toBeVisible()
      const reports = fetchMock.mock.calls
        .map(([url]) => url)
        .find((url) => url.startsWith("/api/v1/admin/reports"))
      replies["GET /api/v1/admin/declarations"] = [200, [one]]
      replies[`GET ${reports}`] = [200, [{ id: "d1" }, { id: "d2" }]]
      await act(() => vi.advanceTimersByTimeAsync(31_000))
      expect(
        await screen.findByRole("link", { name: /^Verificaciones ?1$/ })
      ).toBeVisible()
      expect(screen.getByRole("link", { name: /^Denuncias ?2$/ })).toBeVisible()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe("account protection", () => {
  it("asks for a second factor before opening a privileged role", async () => {
    vi.stubGlobal("location", { ...window.location, assign: vi.fn() })
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [
        200,
        {
          ...pastor,
          grantableRoles: [],
          verifiesPeople: false,
          suspendsPeople: false,
          closesAccounts: false,
          secondFactorNeeded: true,
        },
      ],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Confirmar con un código" })
    )
    expect(window.location.assign).toHaveBeenCalledWith(
      "/oauth2/authorization/koinonia?mfa"
    )
    expect(fetchMock.mock.calls.some(([url]) => url.startsWith(people))).toBe(
      false
    )
  })

  it("sets up the authenticator app when the provider does not", async () => {
    vi.stubGlobal("location", { ...window.location, assign: vi.fn() })
    const fetchMock = open("/segundo-factor", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      "GET /bff/second-factor": [200, { pending: true }],
      "POST /bff/second-factor": [
        200,
        { secret: "ABCDEFGH", uri: "otpauth://totp/x?secret=ABCDEFGH" },
      ],
      "PUT /bff/second-factor": [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Ya tengo la app" })
    )
    expect(await screen.findByText("ABCD EFGH")).toBeVisible()
    await userEvent.type(
      screen.getByLabelText("Código de 6 números"),
      "123 456"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Comprobar el código" })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Ingresar con el código" })
    )
    expect(screen.queryByText("ABCD EFGH")).toBeNull()
    expect(fetchMock).toHaveBeenCalledWith(
      "/bff/second-factor",
      expect.objectContaining({ body: JSON.stringify({ code: "123 456" }) })
    )
    expect(window.location.assign).toHaveBeenCalledWith(
      "/oauth2/authorization/koinonia?mfa"
    )
  })

  it("closes every session before the password changes", async () => {
    vi.stubGlobal("location", {
      ...window.location,
      assign: vi.fn(),
      replace: vi.fn(),
    })
    expect(resumePasswordChange()).toBe(false)
    const fetchMock = open("/perfil", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      "POST /bff/password": [200, { address: "https://id.test/logout" }],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Cambiar contraseña" })
    )
    expect(screen.getByText(/Se cierran todas tus sesiones/)).toBeVisible()
    expect(fetchMock).not.toHaveBeenCalledWith(
      "/bff/password",
      expect.anything()
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Cerrar todo y continuar" })
    )
    await waitFor(() =>
      expect(window.location.assign).toHaveBeenCalledWith(
        "https://id.test/logout"
      )
    )
    // Back from the provider, only once.
    expect(resumePasswordChange()).toBe(true)
    expect(window.location.replace).toHaveBeenCalledWith(
      "/oauth2/authorization/koinonia?password"
    )
    expect(resumePasswordChange()).toBe(false)
  })

  it("suspends an account with a reason", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [ana]],
      [`PUT ${people}/a1/suspension`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Más opciones de Ana" })
    )
    await userEvent.click(
      await screen.findByRole("button", {
        name: "Suspender la cuenta de Ana",
      })
    )
    await userEvent.type(screen.getByLabelText("Motivo"), "Cuenta robada")
    await userEvent.click(screen.getByRole("button", { name: "Suspender" }))
    await waitFor(() =>
      expect(screen.queryByLabelText("Motivo")).not.toBeInTheDocument()
    )
    const put = fetchMock.mock.calls.find(([, o]) => o?.method === "PUT")
    expect(put?.[1]?.body).toBe('{"reason":"Cuenta robada","lastDay":null}')
  })

  it("suspends an account until a day", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [ana]],
      [`PUT ${people}/a1/suspension`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Más opciones de Ana" })
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Suspender la cuenta de Ana" })
    )
    await userEvent.type(screen.getByLabelText("Motivo"), "Pausa")
    const length = screen.getByLabelText("¿Por cuánto tiempo?")
    await userEvent.selectOptions(length, "Hasta una fecha")
    expect(screen.getByRole("button", { name: "Suspender" })).toBeDisabled()
    await userEvent.selectOptions(length, "Una semana")
    expect(screen.getByText(/Podrá ingresar de nuevo después/)).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Suspender" }))
    await waitFor(() =>
      expect(screen.queryByLabelText("Motivo")).not.toBeInTheDocument()
    )
    const put = fetchMock.mock.calls.find(([, o]) => o?.method === "PUT")
    expect(put?.[1]?.body).toBe(
      JSON.stringify({ reason: "Pausa", lastDay: dayAhead(7) })
    )
  })

  it("deletes an account only with the code of the person", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, { ...pastor, closesAccounts: true }],
      [`GET ${people}?query=`]: [200, [ana]],
      [`PUT ${people}/a1/closure`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Más opciones de Ana" })
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Borrar la cuenta de Ana" })
    )
    await userEvent.type(screen.getByLabelText("Motivo"), "Lo pidió")
    const code = screen.getByLabelText(/escribe el código 0000AAAA/)
    await userEvent.type(code, "0000BBBB")
    const send = screen.getByRole("button", { name: "Borrar cuenta" })
    expect(send).toBeDisabled()
    await userEvent.clear(code)
    await userEvent.type(code, "0000aaaa")
    await userEvent.click(send)
    await waitFor(() => expect(code).not.toBeInTheDocument())
    const put = fetchMock.mock.calls.find(([, o]) => o?.method === "PUT")
    expect(put?.[1]?.body).toBe('{"reason":"Lo pidió","code":"0000aaaa"}')
  })

  it("removes the app of a lost phone only with the code of the person", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, { ...pastor, closesAccounts: true }],
      [`GET ${people}?query=`]: [200, [ana]],
      [`POST ${people}/a1/authenticator-removal`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Más opciones de Ana" })
    )
    await userEvent.click(
      screen.getByRole("button", {
        name: "Quitar la app de autenticación de Ana",
      })
    )
    const code = screen.getByLabelText(/escribe el código 0000AAAA/)
    const send = screen.getByRole("button", { name: "Quitar app" })
    await userEvent.type(code, "0000BBBB")
    expect(send).toBeDisabled()
    await userEvent.clear(code)
    await userEvent.type(code, "0000aaaa")
    await userEvent.click(send)
    await waitFor(() => expect(code).not.toBeInTheDocument())
    const post = fetchMock.mock.calls.find(([, o]) => o?.method === "POST")
    expect(post?.[1]?.body).toBe('{"code":"0000aaaa"}')
  })

  it("undoes the deletion while there is time", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, { ...pastor, closesAccounts: true }],
      [`GET ${people}?query=`]: [
        200,
        [
          {
            ...ana,
            closed: true,
            closure: {
              reason: "Lo pidió",
              since: "2026-12-29T12:00:00Z",
              lastDay: "2027-01-28",
            },
          },
        ],
      ],
      [`DELETE ${people}/a1/closure`]: [204, null],
    })
    expect(
      await screen.findByText(/deshacer hasta el 28 de enero de 2027/)
    ).toBeVisible()
    expect(
      screen.queryByRole("button", { name: /Suspender|Dar un rol/ })
    ).not.toBeInTheDocument()
    await userEvent.click(
      screen.getByRole("button", { name: "Deshacer el borrado de Ana" })
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Deshacer el borrado" })
    )
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([, o]) => o?.method === "DELETE")).toBe(
        true
      )
    )
  })

  it("shows why an account is suspended and only offers to reactivate it", async () => {
    open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [
        200,
        [
          {
            ...ana,
            suspended: true,
            suspension: {
              reason: "Robada",
              since: "2026-12-25T12:00:00Z",
              lastDay: "2027-01-05",
            },
          },
        ],
      ],
    })
    expect(
      await screen.findByText(/hasta el 5 de enero de 2027. Motivo: Robada/)
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Reactivar la cuenta de Ana" })
    ).toBeVisible()
    expect(
      screen.queryByRole("button", { name: /Dar un rol|verificación/ })
    ).not.toBeInTheDocument()
  })
})

describe("groups", () => {
  const scopes = "/api/v1/admin/scopes"
  const north = { id: "s1", kind: "GROUP", name: "Grupo Norte", leaders: [] }

  it("gives a leader role for one group", async () => {
    const fetchMock = open("/administracion/roles", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${people}?query=`]: [200, [ana]],
      [`GET ${scopes}`]: [
        200,
        [north, { ...north, id: "s2", name: "Coro", kind: "MINISTRY" }],
      ],
      [`POST ${people}/a1/roles`]: [201, {}],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Dar un rol a Ana" })
    )
    await userEvent.selectOptions(
      screen.getByLabelText("Rol"),
      "Líder de grupo"
    )
    expect(await screen.findByLabelText("Grupo")).toHaveDisplayValue(
      "Grupo Norte"
    )
    expect(
      screen.queryByRole("option", { name: "Coro" })
    ).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Dar este rol" }))
    const post = await waitFor(() => {
      const call = fetchMock.mock.calls.find(([, o]) => o?.method === "POST")
      expect(call).toBeDefined()
      return call
    })
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({
      role: "GROUP_LEADER",
      scopeId: "s1",
      lastDay: null,
    })
  })

  it("explains what closing a group does before doing it", async () => {
    const fetchMock = open("/administracion/grupos", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, pastor],
      [`GET ${scopes}`]: [
        200,
        [
          {
            ...north,
            leaders: [
              { displayName: "Paola", code: "1" },
              { displayName: "Andrés", code: "2" },
            ],
          },
        ],
      ],
      [`DELETE ${scopes}/s1`]: [204, null],
    })
    expect(await screen.findByText("A cargo de Paola y Andrés")).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Cerrar Grupo Norte" })
    )
    expect(screen.getByText(/Le quita este rol a Paola y Andrés/)).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }))
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([, o]) => o?.method === "DELETE")).toBe(
        true
      )
    )
  })

  it("takes a leader from the profile to their own group", async () => {
    open("/perfil", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [
        200,
        {
          ...visitor,
          roles: ["GROUP_LEADER"],
          responsibilities: [
            { role: "GROUP_LEADER", scopeId: "s1", scopeName: "Grupo Norte" },
          ],
        },
      ],
      "GET /api/v1/scopes/s1": [
        200,
        { ...north, leaders: [{ displayName: "Paola", code: "00000005" }] },
      ],
    })
    await userEvent.click(
      await screen.findByRole("link", { name: "Grupo Norte" })
    )
    expect(await screen.findByText("Código 00000005")).toBeVisible()
  })
})

describe("manual", () => {
  it("shows the chapters the server gives for the roles of the person", async () => {
    open("/perfil", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [200, visitor],
      "GET /api/v1/me/manual": [
        200,
        [
          {
            title: "Empezar",
            topics: [
              { title: "Crear tu cuenta", text: "1. Pulsa «Ingresar»." },
            ],
          },
        ],
      ],
    })
    await userEvent.click(
      await screen.findByRole("link", { name: "Manual de usuario" })
    )
    const chapter = await screen.findByRole("heading", { name: "Empezar" })
    expect(screen.getByText("1. Pulsa «Ingresar».")).not.toBeVisible()
    await userEvent.click(chapter)
    expect(screen.getByText("1. Pulsa «Ingresar».")).toBeVisible()
  })
})

describe("privacy", () => {
  const choice = (purpose: string, status = "NOT_GIVEN") => ({
    purpose,
    status,
    audience: purpose.startsWith("COMMUNITY") ? "COMMUNITY" : "CHURCH_OFFICE",
    requires: purpose === "PERSONAL_DATA" ? null : "PERSONAL_DATA",
  })
  const nothing = {
    policyVersion: 1,
    choices: [choice("PERSONAL_DATA"), choice("COMMUNITY_PROFILE")],
    history: [],
  }
  const keeping = {
    ...nothing,
    choices: [choice("PERSONAL_DATA", "GIVEN"), choice("COMMUNITY_PROFILE")],
  }
  const own = {
    personal: null,
    official: {
      legalName: "Ana Prueba",
      birthDate: null,
      membership: "MEMBER",
      attendingSince: null,
      memberSince: "2019-08-18",
      baptism: "UNVERIFIED",
      baptizedOn: null,
      email: "ana@ejemplo.test",
      neighborhood: "Belén",
      occupation: null,
      campus: "Norte",
      reviewed: true,
      version: 1,
      figures: {
        age: 36,
        ageGroup: "ADULT",
        nextBirthday: "2027-05-14",
        yearsAttending: 0,
        yearsAsMember: 7,
      },
    },
    requests: [],
    visibility: "HIDDEN",
    community: {
      displayName: "Ana",
      about: null,
      neighborhood: null,
      member: false,
      memberSinceYear: null,
      baptized: false,
    },
  }
  const signedIn = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, visitor] as Reply,
    "GET /api/v1/me/data": [200, own] as Reply,
  }
  const sent = (fetchMock: ReturnType<typeof open>, method: string) =>
    fetchMock.mock.calls.filter(([, o]) => o?.method === method)

  it("starts with everything off and sends the version that was read", async () => {
    const fetchMock = open("/perfil/privacidad", {
      ...signedIn,
      "GET /api/v1/me/privacy": [200, nothing],
      "PUT /api/v1/me/privacy/PERSONAL_DATA": [200, keeping],
    })
    const switches = await screen.findAllByRole("switch")
    switches.forEach((item) => expect(item).not.toBeChecked())
    expect(
      screen.getByRole("switch", { name: "Mostrar mi perfil" })
    ).toBeDisabled()
    expect(await screen.findByText(/Nadie de la comunidad/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("switch", { name: "Guardar mis datos" })
    )
    await waitFor(() => expect(sent(fetchMock, "PUT")).toHaveLength(1))
    expect(sent(fetchMock, "PUT")[0][1]?.body).toBe(
      '{"granted":true,"policyVersion":1}'
    )
  })

  it("asks before deleting what the person wrote", async () => {
    const fetchMock = open("/perfil/privacidad", {
      ...signedIn,
      "GET /api/v1/me/privacy": [200, keeping],
      "PUT /api/v1/me/privacy/PERSONAL_DATA": [200, nothing],
    })
    await userEvent.click(
      await screen.findByRole("switch", { name: "Guardar mis datos" })
    )
    expect(screen.getByText(/Borraremos el teléfono/)).toBeVisible()
    expect(sent(fetchMock, "PUT")).toHaveLength(0)
    await userEvent.click(
      screen.getByRole("button", { name: "Borrar y desactivar" })
    )
    await waitFor(() => expect(sent(fetchMock, "PUT")).toHaveLength(1))
  })

  it("asks for permission before asking for data", async () => {
    open("/perfil/datos", {
      ...signedIn,
      "GET /api/v1/me/privacy": [200, nothing],
    })
    expect(
      await screen.findByRole("switch", { name: "Guardar mis datos" })
    ).toBeVisible()
    expect(screen.queryByLabelText("Teléfono")).not.toBeInTheDocument()
    expect(screen.getByText("18 de agosto de 2019")).toBeVisible()
  })

  it("shows why the data could not be saved", async () => {
    open("/perfil/datos", {
      ...signedIn,
      "GET /api/v1/me/privacy": [200, keeping],
      "PUT /api/v1/me/data": [
        422,
        { code: "UNDERAGE", message: "Tienes menos de 18 años." },
      ],
    })
    await userEvent.type(await screen.findByLabelText("Teléfono"), "300")
    await userEvent.click(
      screen.getByRole("button", { name: "Guardar mis datos" })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent(/menos de 18/)
  })

  it("closes the form after saving and shows what was kept", async () => {
    const personal = {
      phone: "+573001234567",
      neighborhood: null,
      about: null,
      birthDate: null,
    }
    open("/perfil/datos", {
      ...signedIn,
      "GET /api/v1/me/privacy": [200, keeping],
      "PUT /api/v1/me/data": [200, { ...own, personal }],
    })
    await userEvent.type(await screen.findByLabelText("Teléfono"), "3001234567")
    await userEvent.click(
      screen.getByRole("button", { name: "Guardar mis datos" })
    )
    expect(await screen.findByText("Datos guardados")).toBeVisible()
    expect(screen.getByText("+573001234567")).toBeVisible()
    expect(screen.queryByLabelText("Teléfono")).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole("button", { name: "Editar mis datos" })
    )
    expect(screen.queryByText("Datos guardados")).not.toBeInTheDocument()
    expect(screen.getByLabelText("Teléfono")).toHaveValue("+573001234567")
    await userEvent.click(screen.getByRole("button", { name: "Volver" }))
    expect(screen.queryByLabelText("Teléfono")).not.toBeInTheDocument()
  })

  it("lets anyone read the policy", async () => {
    open("/privacidad", {
      "GET /bff/session": session(false),
      "GET /api/v1/privacy/policy": [
        200,
        {
          version: 1,
          title: "Política de datos",
          body: "Qué guardamos\nLo que escribes.\n\nTus derechos\nVerlos.",
          publishedAt: "2026-12-25T12:00:00Z",
        },
      ],
    })
    expect(
      await screen.findByRole("heading", { name: "Tus derechos" })
    ).toBeVisible()
    expect(screen.getByText("Lo que escribes.")).toBeVisible()
  })

  it("saves the record with the version that was being edited", async () => {
    const file = "/api/v1/admin/accounts/a1/record"
    const fetchMock = open("/administracion/personas/a1", {
      ...signedIn,
      "GET /api/v1/me": [200, pastor],
      [`GET ${file}`]: [
        200,
        {
          displayName: "Ana",
          code: "0000AAAA",
          self: false,
          contact: null,
          official: own.official,
          history: [],
        },
      ],
      "GET /api/v1/admin/accounts?query=0000AAAA": [200, []],
      [`PUT ${file}`]: [
        409,
        { code: "RECORD_CHANGED", message: "Otra persona cambió estos datos." },
      ],
    })
    await userEvent.click(await screen.findByRole("button", { name: "Editar" }))
    await userEvent.type(screen.getByLabelText("Motivo o soporte"), "Acta")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByRole("alert")).toHaveTextContent(/Otra persona/)
    const { reviewed, figures, ...facts } = own.official
    expect(reviewed && figures).toBeTruthy()
    expect(JSON.parse(String(sent(fetchMock, "PUT")[0][1]?.body))).toEqual({
      ...facts,
      occupation: "",
      address: "",
      note: "Acta",
    })
  })

  it("brings to the record what the person declared, to compare it", async () => {
    const file = {
      recordId: null,
      displayName: "Jaime",
      code: "0000JAIM",
      self: false,
      contact: null,
      official: null,
      history: [],
    }
    const answer = {
      ...signedIn,
      "GET /api/v1/me": [200, pastor] as Reply,
    }
    open("/administracion/personas/a1", {
      ...answer,
      "GET /api/v1/admin/accounts/a1/record": [
        200,
        {
          ...file,
          declared: {
            legalName: "Jaime Prueba",
            birthDate: "1970-04-05",
            attendingSince: null,
            membership: "MEMBER",
            baptism: "UNVERIFIED",
          },
        },
      ],
    })
    expect(
      await screen.findByRole("link", { name: "Revisar lo que declaró" })
    ).toHaveAttribute("href", "/administracion/verificaciones/a1")
    await userEvent.click(screen.getByRole("button", { name: "Registrar" }))
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Jaime Prueba")
    const birth = screen.getByLabelText("Fecha de nacimiento")
    expect(birth).toHaveValue("1970-04-05")
    expect(birth).toHaveAccessibleDescription(/Es lo que declaró/)
    expect(screen.getByLabelText("Asiste desde")).toHaveValue("")
    expect(screen.getByLabelText("Relación con la iglesia")).toHaveValue(
      "MEMBER"
    )
    expect(screen.getAllByRole("checkbox")).toHaveLength(3)
    cleanup()
    open("/administracion/personas/a1", {
      ...answer,
      "GET /api/v1/admin/accounts/a1/record": [
        200,
        {
          ...file,
          recordId: "r1",
          declared: null,
          contact: { birthDate: "1971-01-02", mayContact: true },
          official: { ...own.official, birthDate: null },
        },
      ],
    })
    await userEvent.click(await screen.findByRole("button", { name: "Editar" }))
    expect(screen.getByLabelText("Fecha de nacimiento")).toHaveValue(
      "1971-01-02"
    )
    expect(
      screen.getByLabelText("Nombre completo")
    ).not.toHaveAccessibleDescription()
  })

  it("asks someone registered by the church to review their data", async () => {
    const official = { ...own.official, reviewed: false }
    const fetchMock = open("/inicio", {
      ...signedIn,
      "GET /api/v1/me/data": [200, { ...own, official }],
      "GET /api/v1/me/privacy": [200, nothing],
      "PUT /api/v1/me/record": [200, own],
    })
    await userEvent.click(
      await screen.findByRole("link", { name: "Revisar mis datos" })
    )
    expect(await screen.findByText("36 años (adultez)")).toBeVisible()
    expect(screen.getByText("Menos de un año")).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Mis datos están bien" })
    )
    expect(await screen.findByText("Datos guardados")).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Mis datos están bien" })
    ).not.toBeInTheDocument()
    expect(sent(fetchMock, "PUT")[0][1]?.body).toBe(
      '{"neighborhood":"Belén","occupation":null,"version":1}'
    )
  })
})

describe("records", () => {
  const office = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, pastor] as Reply,
  }
  const jobs = "/api/v1/admin/import-jobs"
  const job = {
    id: "j1",
    fileName: "personas.xlsx",
    status: "PENDING",
    ignoredColumns: ["contraseña"],
    createdAt: "2026-12-25T12:00:00Z",
    finishedAt: null,
    totals: null,
  }
  const row = {
    number: 2,
    sourceCode: "K-1",
    name: "Rosa Prueba",
    birthDate: null,
    status: "NEW",
    problems: [],
    differences: [],
    matches: [],
  }
  const calls = (fetchMock: ReturnType<typeof open>, method: string) =>
    fetchMock.mock.calls.filter(([, o]) => o?.method === method)

  it("uploads the file and confirms only what was approved", async () => {
    const fetchMock = open("/administracion/importar", {
      ...office,
      [`GET ${jobs}`]: [200, []],
      [`POST ${jobs}`]: [201, job],
      [`GET ${jobs}/j1`]: [
        200,
        {
          job,
          review: "seen",
          results: [],
          rows: [
            row,
            {
              ...row,
              number: 3,
              name: "Luis Prueba",
              status: "CHANGED",
              differences: [
                { field: "MEMBERSHIP", before: "NEWCOMER", after: "MEMBER" },
              ],
            },
            {
              ...row,
              number: 4,
              name: "Sin fecha",
              status: "INVALID",
              problems: ["fecha_nacimiento: usa una fecha."],
            },
          ],
        },
      ],
      [`POST ${jobs}/j1/confirm`]: [
        409,
        { code: "IMPORT_OUTDATED", message: "Las fichas cambiaron." },
      ],
    })
    await userEvent.upload(
      await screen.findByLabelText("Archivo de Excel"),
      new File(["x"], "personas.xlsx")
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Revisar el archivo" })
    )
    expect(
      await screen.findByRole("heading", { name: "Vas a registrar 1" })
    ).toBeVisible()
    const [, sentFile] = calls(fetchMock, "POST")[0]
    expect(sentFile?.body).toBeInstanceOf(FormData)
    expect(sentFile?.headers).not.toHaveProperty("Content-Type")
    expect(screen.getByText(/contraseña/)).toBeVisible()
    expect(screen.getByText("fecha_nacimiento: usa una fecha.")).toBeVisible()
    expect(screen.getByText(/de Nuevo congregante a/)).toBeVisible()
    await userEvent.click(screen.getByRole("checkbox"))
    expect(
      screen.getByRole("heading", { name: "Vas a registrar 1 y actualizar 1" })
    ).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Confirmar importación" })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent(/cambiaron/)
    expect(calls(fetchMock, "POST")[1][1]?.body).toBe(
      '{"review":"seen","approvedRows":[3]}'
    )
  })

  it("shows the figures and says which ones are hidden", async () => {
    open("/administracion/cifras", {
      ...office,
      "GET /api/v1/admin/indicators": [
        200,
        {
          minimum: 5,
          people: 48,
          membership: {
            NEWCOMER: 0,
            RECOGNIZED: null,
            MEMBER: 31,
            INACTIVE: null,
          },
          baptism: { CONFIRMED: 28, NOT_BAPTIZED: 9, UNVERIFIED: 11 },
          missing: {
            BIRTH_DATE: 6,
            EMAIL: 12,
            NEIGHBORHOOD: 0,
            ACCOUNT: 40,
            REVIEW: 7,
          },
          roles: {
            with: 3,
            without: 7,
            byRole: { PASTOR: 1, SECRETARY: 2, GROUP_LEADER: 0 },
          },
          lastImport: null,
          at: "2026-12-26T15:00:00Z",
        },
      ],
      "GET /api/v1/admin/service-summary": [
        200,
        {
          minimum: 5,
          groups: { open: 6, free: 14, full: 2 },
          services: { open: 3, free: 9, empty: 1, asked: null },
          trips: { open: 0, free: 0, asked: 0 },
          newcomers: {
            days: 30,
            arrived: 12,
            waiting: 2,
            silent: null,
            talked: 8,
            interests: { KNOW: 7, COMPANY: 5, LEARN: null, TAKE_PART: 0 },
          },
          at: "2026-12-26T15:00:00Z",
        },
      ],
    })
    expect(await screen.findByText("Todas las fichas")).toBeVisible()
    expect(
      await screen.findByRole("heading", { name: "Cómo servimos hoy" })
    ).toBeVisible()
    const beside = (label: string) =>
      screen.getByText(label).closest("div")?.querySelector("dd")
    expect(beside("Miembro")).toHaveTextContent("31")
    expect(beside("Nuevo congregante")).toHaveTextContent("0")
    expect(beside("Inactivo")).toHaveTextContent("Oculta")
    expect(beside("Con algún rol")).toHaveTextContent("3")
    expect(beside("Sin ningún rol")).toHaveTextContent("7")
    expect(beside("Secretaría")).toHaveTextContent("2")
    expect(screen.getByText(/menos de 5 personas/)).toBeVisible()
    expect(screen.getByText("Todavía no hay importaciones.")).toBeVisible()
    expect(beside("Grupos que reciben personas")).toHaveTextContent("6")
    expect(beside("Sin nadie todavía")).toHaveTextContent("1")
    expect(beside("Se ofrecieron y esperan respuesta")).toHaveTextContent(
      "Oculta"
    )
    expect(beside("Llegaron en los últimos 30 días")).toHaveTextContent("12")
    expect(beside("Esperan a alguien")).toHaveTextContent("2")
    expect(beside("Conocer la iglesia")).toHaveTextContent("7")
  })

  it("exports only what was chosen and shows why it was not possible", async () => {
    const exportsPath = "/api/v1/admin/record-exports"
    const save = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {})
    vi.stubGlobal(
      "URL",
      Object.assign(URL, {
        createObjectURL: () => "blob:x",
        revokeObjectURL: () => {},
      })
    )
    const replies: Record<string, Reply> = {
      ...office,
      [`GET ${exportsPath}`]: [
        200,
        [
          {
            id: "e1",
            reason: "Invitar al retiro",
            memberships: ["MEMBER"],
            fields: ["EMAIL"],
            people: 31,
            leftOut: 1,
            by: "Marta",
            exportedAt: "2026-12-26T15:00:00Z",
          },
        ],
      ],
      [`POST ${exportsPath}`]: [
        429,
        { code: "TOO_MANY_ATTEMPTS", message: "Hiciste demasiados intentos." },
      ],
    }
    const fetchMock = open("/administracion/fichas/exportar", replies)
    expect(await screen.findByText("Miembro. Nombre, Correo")).toBeVisible()
    expect(screen.getByText(/1 persona sin incluir/)).toBeVisible()
    const button = screen.getByRole("button", { name: "Descargar la lista" })
    expect(button).toBeDisabled()
    await userEvent.type(
      screen.getByLabelText("Para qué necesitas la lista"),
      "Invitar al retiro"
    )
    await userEvent.click(screen.getByRole("checkbox", { name: "Miembro" }))
    await userEvent.click(screen.getByRole("checkbox", { name: "Correo" }))
    await userEvent.click(button)
    expect(await screen.findByRole("alert")).toHaveTextContent(/demasiados/)
    expect(save).not.toHaveBeenCalled()
    expect(calls(fetchMock, "POST")[0][1]?.body).toBe(
      '{"reason":"Invitar al retiro","memberships":["MEMBER"],"fields":["EMAIL"]}'
    )
    replies[`POST ${exportsPath}`] = [200, "file"]
    await userEvent.click(button)
    expect(await screen.findByText(/Lista descargada/)).toBeVisible()
    expect(save).toHaveBeenCalledOnce()
    save.mockRestore()
  })

  it("shows the temporary passwords only once", async () => {
    open("/administracion/importar/j1", {
      ...office,
      [`GET ${jobs}/j1`]: [
        200,
        {
          job: {
            ...job,
            status: "CONFIRMED",
            totals: { created: 2, updated: 0, skipped: 0, rejected: 0 },
          },
          review: null,
          rows: [],
          results: ["r1", "r2"].map((recordId, index) => ({
            number: index + 2,
            sourceCode: null,
            outcome: "CREATED",
            recordId,
            problems: [],
          })),
        },
      ],
      "POST /api/v1/admin/record-accesses": [
        200,
        [
          {
            recordId: "r1",
            name: "Rosa Prueba",
            email: "rosa@ejemplo.test",
            temporaryPassword: "ABCD-EFGH-JKLM-NPQR",
            expiresAt: "2027-01-01T17:00:00Z",
            problem: null,
          },
          {
            recordId: "r2",
            name: "Luis Prueba",
            email: null,
            temporaryPassword: null,
            expiresAt: null,
            problem: "Falta su correo.",
          },
        ],
      ],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Dar acceso a las nuevas" })
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Crear clave temporal" })
    )
    expect(await screen.findByText("ABCD-EFGH-JKLM-NPQR")).toBeVisible()
    expect(screen.getByText(/Sirve hasta el .*1 de enero/)).toBeVisible()
    expect(screen.getByText(/Falta su correo/)).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Ya las anoté" }))
    expect(screen.queryByText("ABCD-EFGH-JKLM-NPQR")).not.toBeInTheDocument()
  })

  const rosa = {
    recordId: "r1",
    displayName: "Rosa",
    code: "0193F0A1",
    sourceCode: null,
    self: false,
    contact: null,
    official: null,
    history: [],
  }

  it("does not offer a temporary password to whoever chose their own", async () => {
    open("/administracion/fichas/r1", {
      ...office,
      "GET /api/v1/admin/records/r1": [200, rosa],
      "GET /api/v1/admin/records/r1/access": [200, { ownPassword: true }],
    })
    expect(
      await screen.findByText("Ya ingresa con su propia clave.")
    ).toBeVisible()
    expect(screen.getByText(/la recupera desde la pantalla/)).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Dar otra clave temporal" })
    ).not.toBeInTheDocument()
  })

  it("keeps the new password in sight when the account appears", async () => {
    const replies: Record<string, Reply> = {
      ...office,
      "GET /api/v1/admin/records/r1": [200, { ...rosa, code: null }],
      "GET /api/v1/admin/records/r1/access": [200, { ownPassword: false }],
      "POST /api/v1/admin/record-accesses": [
        200,
        [
          {
            recordId: "r1",
            name: "Rosa Prueba",
            email: "rosa@ejemplo.test",
            temporaryPassword: "ABCD-EFGH-JKLM-NPQR",
            expiresAt: "2027-01-01T17:00:00Z",
            problem: null,
          },
        ],
      ],
    }
    open("/administracion/fichas/r1", replies)
    await userEvent.click(
      await screen.findByRole("button", { name: "Dar acceso" })
    )
    replies["GET /api/v1/admin/records/r1"] = [200, rosa]
    await userEvent.click(
      screen.getByRole("button", { name: "Crear clave temporal" })
    )
    expect(await screen.findByText(/dura 7 días/)).toBeVisible()
    expect(screen.getByText("ABCD-EFGH-JKLM-NPQR")).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Ya las anoté" }))
    expect(
      screen.getByRole("button", { name: "Dar otra clave temporal" })
    ).toBeVisible()
  })

  it("warns before registering someone twice", async () => {
    const fetchMock = open("/administracion/fichas/nueva", {
      ...office,
      "POST /api/v1/admin/records": [
        409,
        { code: "POSSIBLE_DUPLICATE", message: "Ya hay una ficha." },
      ],
    })
    await userEvent.type(
      await screen.findByLabelText("Nombre completo"),
      "Rosa Prueba"
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await userEvent.click(
      await screen.findByRole("button", { name: "Es otra persona, guardar" })
    )
    await waitFor(() => expect(calls(fetchMock, "POST")).toHaveLength(2))
    expect(
      calls(fetchMock, "POST").map(
        ([, o]) => JSON.parse(String(o?.body)).anyway
      )
    ).toEqual([false, true])
  })

  it("finds people by name and keeps the search in the address", async () => {
    open("/administracion/fichas?nombre=rosa", {
      ...office,
      "GET /api/v1/admin/records?name=rosa&page=0": [
        200,
        {
          total: 51,
          pageSize: 50,
          items: [
            {
              id: "r1",
              legalName: "Rosa Prueba",
              membership: "MEMBER",
              campus: "Norte",
              sourceCode: "K-1",
              hasAccount: true,
              roles: ["SECRETARY", "GROUP_LEADER"],
            },
          ],
        },
      ],
    })
    expect(
      await screen.findByText(
        "Miembro, sede Norte, con cuenta, rol: Secretaría, Líder de grupo"
      )
    ).toBeVisible()
    expect(screen.getByText("Página 1 de 2")).toBeVisible()
    expect(screen.getByLabelText("Buscar por nombre")).toHaveValue("rosa")
  })

  it("does not open the records to other people", async () => {
    open("/administracion/fichas", {
      ...office,
      "GET /api/v1/me": [200, visitor],
    })
    expect(await screen.findByText(/no lleva las fichas/)).toBeVisible()
  })
})

describe("verification", () => {
  const own = "/api/v1/me/declaration"
  const queue = "/api/v1/admin/declarations"
  const declared = {
    legalName: "Olga Prueba",
    birthDate: "1970-04-05",
    membership: "MEMBER",
    attendingSince: null,
    baptism: "CONFIRMED",
    phone: null,
    reference: "El coro",
    status: "OPEN",
    version: 3,
    sentAt: "2026-12-25T12:00:00Z",
    answer: null,
  }
  const allowed = {
    policyVersion: 1,
    choices: [{ purpose: "PERSONAL_DATA", status: "GIVEN", requires: null }],
    history: [],
  }
  const outside = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, visitor] as Reply,
    "GET /api/v1/me/privacy": [200, allowed] as Reply,
  }
  const office = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, pastor] as Reply,
    [`GET ${queue}`]: [
      200,
      [
        {
          accountId: "o1",
          legalName: "Olga Prueba",
          displayName: "Olga",
          code: "0000OLGA",
          sentAt: "2026-12-25T12:00:00Z",
        },
      ],
    ] as Reply,
    [`GET ${queue}/o1`]: [
      200,
      {
        declaration: declared,
        displayName: "Olga",
        code: "0000OLGA",
        withdrawn: true,
        self: false,
        similar: [
          {
            id: "r1",
            taken: false,
            record: {
              ...declared,
              legalName: "Olga María Prueba",
              baptism: "UNVERIFIED",
              figures: null,
            },
          },
        ],
      },
    ] as Reply,
  }
  const sent = (fetchMock: ReturnType<typeof open>, method: string) =>
    fetchMock.mock.calls
      .filter(([, o]) => o?.method === method)
      .map(([url, o]) => [url, JSON.parse(String(o?.body))])

  it("lets someone outside declare who they are and shows that it arrived", async () => {
    const fetchMock = open("/verificacion", {
      ...outside,
      [`GET ${own}`]: [200, { declaration: null }],
      [`PUT ${own}`]: [200, { declaration: declared }],
    })
    await userEvent.type(
      await screen.findByLabelText("Nombre completo"),
      "Olga Prueba"
    )
    await userEvent.selectOptions(
      screen.getByLabelText("Tu relación con la iglesia"),
      "Soy miembro"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar a la iglesia" })
    )
    expect(await screen.findByText("Recibimos tus datos")).toBeVisible()
    expect(screen.queryByLabelText("Nombre completo")).not.toBeInTheDocument()
    expect(sent(fetchMock, "PUT")).toEqual([
      [own, expect.objectContaining({ membership: "MEMBER", birthDate: null })],
    ])
  })

  it("asks for permission before anything, and shows why it was not accepted", async () => {
    open("/verificacion", {
      ...outside,
      "GET /api/v1/me/privacy": [
        200,
        {
          ...allowed,
          choices: [{ ...allowed.choices[0], status: "NOT_GIVEN" }],
        },
      ],
      [`GET ${own}`]: [200, { declaration: null }],
    })
    expect(await screen.findByRole("switch")).not.toBeChecked()
    expect(screen.queryByLabelText("Nombre completo")).not.toBeInTheDocument()
    cleanup()
    open("/verificacion", {
      ...outside,
      [`GET ${own}`]: [
        200,
        {
          declaration: {
            ...declared,
            status: "REJECTED",
            answer: "Falta tu apellido",
          },
        },
      ],
    })
    expect(await screen.findByText("Falta tu apellido")).toBeVisible()
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Olga Prueba")
  })

  it("joins an account to the record that the church had", async () => {
    const fetchMock = open("/administracion/verificaciones", {
      ...office,
      [`POST ${queue}/o1/join`]: [204, null],
      "GET /api/v1/admin/records/r1": [500, { code: "X", message: "La ficha" }],
    })
    await screen.findByRole("link", { name: /Olga/ })
    const reads = () =>
      fetchMock.mock.calls.filter(([url]) => url === queue).length
    const before = reads()
    await userEvent.click(screen.getByRole("button", { name: "Actualizar" }))
    await waitFor(() => expect(reads()).toBe(before + 1))
    await userEvent.click(screen.getByRole("link", { name: /Olga/ }))
    expect(await screen.findByText("Dice que sí")).toBeVisible()
    expect(screen.getByText(/ya le retiró la verificación/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: /Es esta persona/ })
    )
    await userEvent.type(
      screen.getByLabelText("¿Cómo confirmaste quién es?"),
      "Vino a la oficina"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Unir y verificar" })
    )
    await waitFor(() =>
      expect(sent(fetchMock, "POST")).toEqual([
        [
          `${queue}/o1/join`,
          { recordId: "r1", note: "Vino a la oficina", version: 3 },
        ],
      ])
    )
    expect(await screen.findByText("La ficha")).toBeVisible()
    expect(
      fetchMock.mock.calls.filter(([url]) => url === `${queue}/o1`)
    ).toHaveLength(1)
  })

  it("asks to check each thing that was declared before it is official", async () => {
    const fetchMock = open("/administracion/verificaciones/o1", {
      ...office,
      [`POST ${queue}/o1/record`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Crear una ficha nueva" })
    )
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Olga Prueba")
    expect(screen.getByLabelText("Fecha de nacimiento")).toHaveValue(
      "1970-04-05"
    )
    await userEvent.type(
      screen.getByLabelText("Motivo o soporte"),
      "La conoce el pastor"
    )
    expect(screen.getByLabelText("Relación con la iglesia")).toHaveValue(
      "MEMBER"
    )
    const save = screen.getByRole("button", { name: "Guardar" })
    await userEvent.click(save)
    expect(screen.getByRole("alert")).toHaveTextContent(/Marca «Lo comprobé»/)
    expect(sent(fetchMock, "POST")).toEqual([])
    const membership = screen.getByRole("checkbox", { name: /relación/ })
    await userEvent.click(membership)
    // Another answer has to be checked again.
    await userEvent.selectOptions(
      screen.getByLabelText("Relación con la iglesia"),
      "Congregante"
    )
    expect(membership).not.toBeChecked()
    await userEvent.selectOptions(
      screen.getByLabelText("Bautismo"),
      "Sin verificar"
    )
    expect(
      screen.queryByRole("checkbox", { name: /bautismo/ })
    ).not.toBeInTheDocument()
    for (const check of screen.getAllByRole("checkbox"))
      await userEvent.click(check)
    await userEvent.click(save)
    await waitFor(() =>
      expect(sent(fetchMock, "POST")).toEqual([
        [
          `${queue}/o1/record`,
          expect.objectContaining({
            birthDate: "1970-04-05",
            baptism: "UNVERIFIED",
            membership: "RECOGNIZED",
            confirmed: ["LEGAL_NAME", "BIRTH_DATE", "MEMBERSHIP"],
            version: 3,
            anyway: false,
          }),
        ],
      ])
    )
  })
})

describe("publishing", () => {
  const events = "/api/v1/admin/events"
  const texts = "/api/v1/admin/welcome"
  const vigil = {
    id: "e1",
    title: "Vigilia",
    description: null,
    place: "Sede",
    startsAt: "2099-01-04T19:00:00",
    endsAt: "2099-01-04T21:00:00",
    audience: "PUBLIC",
    status: "PUBLISHED",
    version: 2,
    signUp: false,
    capacity: null,
    signedUp: 0,
  }
  const steps = {
    slug: "horarios",
    approved: { title: "Horarios", summary: "Cuándo", body: "Domingos" },
    approvedAt: "2026-01-04T14:00:00Z",
    visible: true,
    draft: {
      title: "Horarios nuevos",
      summary: "Cuándo",
      body: "Sábados",
      version: 3,
      writtenBy: "Camilo",
      writtenAt: "2026-02-04T14:00:00Z",
    },
  }
  const signedIn = (account: object) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
  })
  const sent = (mock: ReturnType<typeof open>, method: string) =>
    mock.mock.calls
      .filter(([, options]) => options?.method === method)
      .map(([url, options]) => [url, JSON.parse(String(options?.body ?? null))])

  it("publishes an event of several weeks with the hours of the church", async () => {
    const mock = open("/administracion/agenda/nuevo", {
      ...signedIn(pastor),
      [`GET ${events}`]: [200, [vigil]],
      [`POST ${events}`]: [201, [vigil, vigil]],
    })
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText("Título"), "Vigilia")
    await user.type(screen.getByLabelText("Día"), "2099-01-04")
    await user.type(screen.getByLabelText("Empieza"), "19:00")
    await user.type(screen.getByLabelText("Termina"), "21:00")
    await user.selectOptions(screen.getByLabelText("Se repite"), "2")
    await user.click(screen.getByRole("button", { name: "Publicar" }))
    expect(
      await screen.findByText("Publicamos 2 encuentros en la agenda.")
    ).toBeVisible()
    expect(sent(mock, "POST")[0][1]).toMatchObject({
      startsAt: "2099-01-04T19:00",
      endsAt: "2099-01-04T21:00",
      weeks: 2,
      publish: true,
    })
    expect(await screen.findByText(/7:00/)).toBeVisible()
  })

  it("explains that a cancelled event is still announced", async () => {
    const mock = open("/administracion/agenda/e1", {
      ...signedIn(pastor),
      [`GET ${events}`]: [200, [vigil]],
      [`POST ${events}/e1/cancellation`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Cancelar el encuentro" })
    )
    expect(screen.getByText(/con el aviso «Cancelado»/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Sí, cancelarlo" })
    )
    expect(await screen.findByText(/La agenda ya lo avisa/)).toBeVisible()
    expect(sent(mock, "POST")[0][1]).toEqual({ version: 2 })
  })

  it("tells everyone when an event was cancelled", async () => {
    open("/agenda", {
      "GET /bff/session": session(false),
      "GET /api/v1/events?cancelled=true": [
        200,
        [{ ...service, cancelled: true }],
      ],
    })
    expect(await screen.findByText("Cancelado")).toBeVisible()
  })

  const agenda = "GET /api/v1/events?cancelled=true"
  const own = "GET /api/v1/events/sign-ups"

  it("gives a place in an event and takes it back", async () => {
    const replies: Record<string, Reply> = {
      ...signedIn(visitor),
      [agenda]: [200, [{ ...service, open: true, spots: 1 }]],
      [own]: [200, { events: [], need: null }],
      "PUT /api/v1/events/1/sign-up": [204, null],
      "DELETE /api/v1/events/1/sign-up": [204, null],
    }
    const mock = open("/agenda", replies)
    expect(await screen.findByText("Queda 1 cupo.")).toBeVisible()
    const button = await screen.findByRole("button", {
      name: /^Inscribirme en Culto/,
    })
    replies[own] = [200, { events: ["1"], need: null }]
    replies[agenda] = [200, [{ ...service, open: true, spots: 0 }]]
    await userEvent.click(button)
    expect(await screen.findByText("Ya te inscribiste")).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: /^Ya no voy/ }))
    await waitFor(() => expect(sent(mock, "DELETE")).toHaveLength(1))
  })

  it("says what is missing before signing up, only when asked", async () => {
    const mock = open("/agenda", {
      ...signedIn(visitor),
      [agenda]: [200, [{ ...service, open: true }]],
      [own]: [200, { events: [], need: "CONSENT" }],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: /^Inscribirme/ })
    )
    expect(screen.getByRole("link", { name: "Ir a Privacidad" })).toBeVisible()
    expect(sent(mock, "PUT")).toHaveLength(0)
  })

  it("offers no place when it is full, and asks strangers to sign in", async () => {
    open("/agenda", {
      "GET /bff/session": session(false),
      [agenda]: [
        200,
        [
          { ...service, open: true, spots: 0 },
          { ...service, id: "2", title: "Retiro", open: true, spots: 4 },
        ],
      ],
    })
    expect(await screen.findByText("Ya no quedan cupos.")).toBeVisible()
    expect(
      await screen.findAllByRole("link", { name: "Ingresar para inscribirte" })
    ).toHaveLength(1)
  })

  it("publishes an event with places and shows who took them", async () => {
    const mock = open("/administracion/agenda/nuevo", {
      ...signedIn(pastor),
      [`GET ${events}`]: [
        200,
        [
          { ...vigil, signUp: true, capacity: 30, signedUp: 2 },
          {
            ...vigil,
            id: "e2",
            title: "Retiro",
            startsAt: "2020-01-04T19:00:00",
            endsAt: "2020-01-04T21:00:00",
            signUp: true,
            signedUp: 1,
          },
        ],
      ],
      [`POST ${events}`]: [201, [vigil]],
      [`GET ${events}/e2/sign-ups`]: [
        200,
        [{ accountId: "a1", name: "Ana", code: "0000AAAA", came: null }],
      ],
      [`PUT ${events}/e2/sign-ups/a1`]: [204, null],
    })
    const user = userEvent.setup()
    await user.selectOptions(await screen.findByLabelText("Inscripción"), "yes")
    await user.type(screen.getByLabelText("Cupos (opcional)"), "30")
    await user.click(screen.getByRole("button", { name: "Publicar" }))
    expect(await screen.findByText(/2 inscritos de 30 cupos/)).toBeVisible()
    expect(sent(mock, "POST")[0][1]).toMatchObject({
      signUp: true,
      capacity: 30,
    })
    await user.click(screen.getByRole("link", { name: /Retiro/ }))
    await user.click(await screen.findByRole("button", { name: "Vino Ana" }))
    await waitFor(() =>
      expect(sent(mock, "PUT")[0]).toEqual([
        `${events}/e2/sign-ups/a1`,
        { came: true },
      ])
    )
  })

  it("lets the welcome team write but not approve", async () => {
    open("/administracion/primeros-pasos/horarios", {
      ...signedIn({
        ...pastor,
        roles: ["WELCOME_TEAM"],
        verifiesPeople: false,
        approvesWelcome: false,
        editsAgenda: false,
      }),
      [`GET ${texts}`]: [200, [steps]],
    })
    expect(await screen.findByText("Sábados")).toBeVisible()
    expect(screen.getByText("Domingos")).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Aprobar y publicar" })
    ).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Editar" })).toBeVisible()
  })

  it("approves exactly the version that was read", async () => {
    const mock = open("/administracion/primeros-pasos/horarios", {
      ...signedIn(pastor),
      [`GET ${texts}`]: [200, [steps]],
      [`POST ${texts}/horarios/publication`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Aprobar y publicar" })
    )
    expect(await screen.findByText("El texto ya está publicado.")).toBeVisible()
    expect(sent(mock, "POST")[0][1]).toEqual({ version: 3 })
  })

  it("is closed to who does not publish", async () => {
    open("/administracion/agenda", signedIn(visitor))
    expect(
      await screen.findByText(/Tu cuenta no publica en la agenda/)
    ).toBeVisible()
  })
})

describe("safety", () => {
  const person = {
    accountId: "0193f000-0000-7000-a000-000000000005",
    displayName: "Paola",
    about: "Me gusta cantar",
    neighborhood: null,
    member: true,
    memberSinceYear: 2019,
    baptized: false,
  }
  const profile = `/comunidad/personas/${person.accountId}`
  const community = `GET /api/v1/community/people/${person.accountId}`
  const signedIn = (account: object = visitor): Record<string, Reply> => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account],
    "GET /api/v1/safety/reports": [200, []],
    "GET /api/v1/safety/blocks": [200, []],
    [community]: [200, person],
  })
  const report = {
    id: "d1",
    category: "MINOR_AT_RISK",
    urgent: true,
    status: "IN_REVIEW",
    account: { id: person.accountId, displayName: "Paola", code: "00000005" },
    responsible: "Esteban",
    outcome: null,
    createdAt: "2026-12-20T15:00:00Z",
    description: "Algo que pasó",
    person: "Paola",
    talent: null,
    avoid: "NOBODY",
    answer: null,
    version: 2,
    reporter: { id: "a1", displayName: "Ana", code: "0000AAAA" },
    mine: true,
    suspended: false,
    profileHidden: false,
    steps: [
      { kind: "TAKEN", note: null, by: "Esteban", at: "2026-12-20T16:00:00Z" },
    ],
  }
  const body = (fetchMock: ReturnType<typeof open>, url: string) => {
    const call = fetchMock.mock.calls.find(
      ([to, init]) => to === url && init?.method && init.method !== "GET"
    )
    return call ? JSON.parse(String(call[1]?.body)) : null
  }

  it("says what the church verified and reports from the profile", async () => {
    const fetchMock = open(profile, {
      ...signedIn(),
      "POST /api/v1/safety/reports": [201, {}],
    })
    expect(await screen.findByText(/no garantiza cómo actúa/)).toBeVisible()
    await userEvent.click(screen.getByRole("link", { name: "Denunciar" }))
    await userEvent.click(
      await screen.findByRole("button", { name: "Enviar denuncia" })
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Elige qué pasó.")
    await userEvent.selectOptions(screen.getByLabelText("¿Qué pasó?"), "FRAUD")
    await userEvent.type(screen.getByLabelText("Cuéntanos"), "Me pidió dinero")
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar denuncia" })
    )
    expect(await screen.findByText(/La recibimos/)).toBeVisible()
    expect(body(fetchMock, "/api/v1/safety/reports")).toEqual({
      category: "FRAUD",
      description: "Me pidió dinero",
      person: "Paola",
      accountId: person.accountId,
      talentId: null,
      avoid: "NOBODY",
    })
  })

  it("reports one talent and the team reads how it was", async () => {
    const fetchMock = open(profile, {
      ...signedIn({ ...visitor, communityAccess: true }),
      [`${community}/talents`]: [
        200,
        [
          {
            id: "t1",
            kind: "TRADE",
            category: "HOME_REPAIR",
            title: "Plomería",
            description: null,
            terms: "PAID",
            verified: false,
          },
        ],
      ],
      "POST /api/v1/safety/reports": [201, {}],
    })
    await userEvent.click(
      await screen.findByRole("link", { name: /Denunciar este talento/ })
    )
    expect(await screen.findByText("«Plomería»")).toBeVisible()
    await userEvent.selectOptions(screen.getByLabelText("¿Qué pasó?"), "FRAUD")
    await userEvent.type(screen.getByLabelText("Cuéntanos"), "Me pidió dinero")
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar denuncia" })
    )
    expect(await screen.findByText(/La recibimos/)).toBeVisible()
    expect(body(fetchMock, "/api/v1/safety/reports")).toMatchObject({
      accountId: person.accountId,
      talentId: "t1",
    })
  })

  it("shows the team the reported talent", async () => {
    open("/administracion/denuncias/d1", {
      ...signedIn(pastor),
      "GET /api/v1/admin/reports/d1": [
        200,
        { ...report, talent: "Plomería\nArreglo fugas" },
      ],
    })
    expect(await screen.findByText("Talento denunciado")).toBeVisible()
    expect(screen.getByText(/Arreglo fugas/)).toBeVisible()
  })

  it("explains a block before doing it", async () => {
    const block = `/api/v1/safety/blocks/${person.accountId}`
    const fetchMock = open(profile, {
      ...signedIn(),
      [`PUT ${block}`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Bloquear" })
    )
    expect(screen.getByText(/No le avisamos/)).toBeVisible()
    expect(fetchMock.mock.calls.some(([url]) => url === block)).toBe(false)
    await userEvent.click(screen.getByRole("button", { name: "Sí, bloquear" }))
    expect(await screen.findByText("Bloqueaste a Paola.")).toBeVisible()
  })

  it("does not offer to report or block oneself", async () => {
    open(profile, signedIn({ ...visitor, code: "00000005" }))
    expect(await screen.findByText(/Así te ve la comunidad/)).toBeVisible()
    expect(screen.queryByText("Denunciar")).not.toBeInTheDocument()
  })

  it("shows the answer to who reported", async () => {
    open("/perfil/seguridad", {
      ...signedIn(),
      "GET /api/v1/safety/reports": [
        200,
        [{ ...report, status: "CLOSED", answer: "Ya hablamos con ella" }],
      ],
      "GET /api/v1/safety/blocks": [200, [person]],
    })
    expect(
      await screen.findByText("Respuesta: Ya hablamos con ella")
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Desbloquear a Paola" })
    ).toBeVisible()
  })

  it("keeps reports away from who does not attend them", async () => {
    const fetchMock = open("/administracion/denuncias", signedIn())
    expect(await screen.findByText(/no atiende denuncias/)).toBeVisible()
    expect(
      fetchMock.mock.calls.some(([url]) => url.includes("/admin/reports"))
    ).toBe(false)
  })

  it("ends a report with an answer", async () => {
    const fetchMock = open("/administracion/denuncias/d1", {
      ...signedIn(pastor),
      "GET /api/v1/admin/reports/d1": [200, report],
      "POST /api/v1/admin/reports/d1/closure": [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Responder y terminar" })
    )
    await userEvent.selectOptions(
      screen.getByLabelText("¿Cómo termina?"),
      "REFERRED"
    )
    await userEvent.type(
      screen.getByLabelText("Respuesta para quien denunció"),
      "Gracias por contarlo"
    )
    await userEvent.click(screen.getByRole("button", { name: "Terminar" }))
    await waitFor(() =>
      expect(body(fetchMock, "/api/v1/admin/reports/d1/closure")).toEqual({
        version: 2,
        outcome: "REFERRED",
        answer: "Gracias por contarlo",
      })
    )
  })
})

describe("talents", () => {
  const accountId = "0193f000-0000-7000-a000-000000000005"
  const talent = {
    id: "t1",
    kind: "TRADE",
    category: "HOME_REPAIR",
    title: "Electricista",
    description: null,
    terms: "PAID",
    verified: false,
  }
  const found = {
    talent,
    accountId,
    displayName: "Paola",
    neighborhood: null,
  }
  const contact = {
    id: "c1",
    sent: false,
    accountId,
    displayName: "Paola",
    talent: "Guitarra",
    message: "¿Me enseñas a tocar?",
    status: "PENDING",
    answer: null,
    phone: null,
    sharing: false,
    done: null,
    otherDone: null,
    createdAt: "2026-12-20T15:00:00Z",
  }
  const member = { ...visitor, communityAccess: true }
  const search = "/api/v1/community/talents?"
  const contacts = "/api/v1/connections"
  const signedIn = (account: object = member): Record<string, Reply> => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account],
    [`GET ${contacts}`]: [200, [contact]],
    [`GET ${search}`]: [200, { found: [found], next: "t1" }],
  })
  const body = (fetchMock: ReturnType<typeof open>, url: string) => {
    const call = fetchMock.mock.calls.find(
      ([to, init]) => to === url && init?.method && init.method !== "GET"
    )
    return call ? JSON.parse(String(call[1]?.body)) : null
  }

  it("lets each one say if the service was done, and take it back", async () => {
    const result = `${contacts}/c1/result`
    const said = (fetchMock: ReturnType<typeof open>) =>
      fetchMock.mock.calls
        .filter(([url]) => url === result)
        .map(([, init]) => JSON.parse(String(init?.body)))
    const accepted = { ...contact, status: "ACCEPTED", otherDone: true }
    const first = open("/comunidad/contactos", {
      ...signedIn(),
      [`GET ${contacts}`]: [200, [accepted]],
      [`PUT ${result}`]: [204, null],
    })
    expect(await screen.findByText(/Paola dice que sí se hizo/)).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Sí se hizo" }))
    expect(said(first)).toEqual([{ done: true }])
    cleanup()
    const second = open("/comunidad/contactos", {
      ...signedIn(),
      [`GET ${contacts}`]: [200, [{ ...accepted, done: true }]],
      [`PUT ${result}`]: [204, null],
    })
    const pressed = await screen.findByRole("button", { name: "Sí se hizo" })
    expect(pressed).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(pressed)
    expect(said(second)).toEqual([{ done: null }])
  })

  it("does not present a declaration as checked, and goes on", async () => {
    open("/comunidad/talentos", {
      ...signedIn(),
      [`GET ${search}after=t1`]: [
        200,
        {
          found: [
            { ...found, talent: { ...talent, id: "t2", verified: true } },
          ],
          next: null,
        },
      ],
    })
    expect(
      await screen.findByText(/La iglesia no lo ha comprobado/)
    ).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Ver más" }))
    expect(
      await screen.findByText("Documento revisado por la iglesia")
    ).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Ver más" })
    ).not.toBeInTheDocument()
  })

  it("searches only when asked to", async () => {
    const fetchMock = open("/comunidad/talentos", {
      ...signedIn(),
      [`GET ${search}text=luz`]: [200, { found: [], next: null }],
    })
    await userEvent.type(await screen.findByLabelText("¿Qué necesitas?"), "luz")
    expect(
      fetchMock.mock.calls.filter(([url]) => url.startsWith(search))
    ).toHaveLength(1)
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }))
    expect(await screen.findByText(/con esos filtros/)).toBeVisible()
  })

  it("stays closed until the church verifies the account", async () => {
    const fetchMock = open("/comunidad/talentos", signedIn(visitor))
    expect(await screen.findByText(/cuando la iglesia verifica/)).toBeVisible()
    expect(fetchMock.mock.calls.some(([url]) => url.startsWith(search))).toBe(
      false
    )
  })

  it("asks for contact without sharing the phone unless told", async () => {
    const fetchMock = open(`/comunidad/personas/${accountId}`, {
      ...signedIn(),
      [`GET /api/v1/community/people/${accountId}`]: [
        200,
        {
          accountId,
          displayName: "Paola",
          about: null,
          neighborhood: null,
          member: false,
          memberSinceYear: null,
          baptized: false,
        },
      ],
      [`GET /api/v1/community/people/${accountId}/talents`]: [200, [talent]],
      [`POST ${contacts}`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: /Pedir contacto/ })
    )
    await userEvent.type(
      screen.getByLabelText("Mensaje para Paola"),
      "Se dañó una lámpara"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar solicitud" })
    )
    expect(await screen.findByText(/Enviamos tu solicitud/)).toBeVisible()
    expect(body(fetchMock, contacts)).toEqual({
      talentId: "t1",
      message: "Se dañó una lámpara",
      sharePhone: false,
    })
  })

  it("answers who wrote, and shows a phone only when there is one", async () => {
    const fetchMock = open("/comunidad/contactos", {
      ...signedIn(),
      [`GET ${contacts}`]: [
        200,
        [
          contact,
          {
            ...contact,
            id: "c2",
            sent: true,
            status: "ACCEPTED",
            displayName: "Luis",
            phone: "+573001234567",
          },
        ],
      ],
      [`POST ${contacts}/c1/answer`]: [204, null],
    })
    expect(
      await screen.findByRole("link", { name: "+573001234567" })
    ).toHaveAttribute("href", "tel:+573001234567")
    await userEvent.click(
      screen.getByRole("button", { name: "Aceptar a Paola" })
    )
    await userEvent.click(screen.getByLabelText("Compartir mi teléfono"))
    await userEvent.click(
      screen.getByRole("button", { name: "Aceptar contacto" })
    )
    await waitFor(() =>
      expect(body(fetchMock, `${contacts}/c1/answer`)).toEqual({
        accepted: true,
        answer: "",
        sharePhone: true,
      })
    )
  })

  it("adds a talent and says that nobody sees it yet", async () => {
    const own = "/api/v1/me/talents"
    const fetchMock = open("/perfil/talentos", {
      ...signedIn(),
      [`GET ${own}`]: [200, { shown: false, talents: [] }],
      [`POST ${own}`]: [201, { shown: false, talents: [] }],
    })
    expect(await screen.findByText(/Ahora nadie/)).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Agregar" }))
    await userEvent.type(screen.getByLabelText("Nombre"), "Guitarra")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Elige qué es")
    await userEvent.selectOptions(screen.getByLabelText("¿Qué es?"), "TALENT")
    await userEvent.selectOptions(screen.getByLabelText("Área"), "MUSIC")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(body(fetchMock, own)).toEqual({
        kind: "TALENT",
        category: "MUSIC",
        title: "Guitarra",
        description: "",
        terms: "NOT_OFFERED",
      })
    )
  })

  it("lets the office confirm others and not themselves", async () => {
    const reviews = "/api/v1/admin/talent-reviews"
    const review = {
      ...talent,
      version: 2,
      accountId,
      displayName: "Paola",
      code: "00000005",
    }
    const fetchMock = open("/administracion/talentos", {
      ...signedIn(pastor),
      [`GET ${reviews}`]: [
        200,
        [review, { ...review, id: "t9", code: pastor.code }],
      ],
      [`POST ${reviews}/t1`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Comprobado" })
    )
    expect(screen.getByText(/lo debe revisar otra persona/)).toBeVisible()
    await userEvent.type(
      screen.getByLabelText("¿Qué documento viste?"),
      "Tarjeta profesional"
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(body(fetchMock, `${reviews}/t1`)).toEqual({
        accepted: true,
        note: "Tarjeta profesional",
        version: 2,
      })
    )
  })

  it("tells at home that someone waits", async () => {
    open("/inicio", signedIn())
    expect(
      await screen.findByText("Una persona quiere hablar contigo")
    ).toBeVisible()
  })
})

describe("family", () => {
  const own = "/api/v1/me/family"
  const cases = "/api/v1/admin/minors"
  const relative = {
    id: "r1",
    name: "Paola",
    kind: "STEP_PARENT",
    status: "PENDING",
    sent: false,
    since: null,
    change: null,
  }
  const minor = {
    id: "m1",
    kind: "PARENT",
    status: "CONFIRMED",
    legalName: "Sofía Prueba",
    birthDate: "2015-03-10",
    attendingSince: null,
    baptizedOn: null,
    answer: null,
  }
  const me = {
    id: "h1",
    name: "Marcela",
    minor: false,
    minorId: null,
    active: true,
    self: true,
    removable: true,
  }
  const empty = {
    needs: null,
    relatives: [],
    home: null,
    invitations: [],
    minors: [],
    past: [],
  }
  const signedIn = (family: object): Record<string, Reply> => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, { ...visitor, communityAccess: true }],
    "GET /api/v1/privacy/policy": [
      200,
      { version: 2, title: "", body: "", publishedAt: "" },
    ],
    [`GET ${own}`]: [200, { ...empty, ...family }],
  })
  const sent = (fetchMock: ReturnType<typeof open>, url: string) => {
    const call = fetchMock.mock.calls.find(
      ([to, init]) => to === url && init?.method === "POST"
    )
    return call ? JSON.parse(String(call[1]?.body)) : null
  }

  it("lets the other person confirm the tie", async () => {
    const fetchMock = open("/perfil/familia", {
      ...signedIn({ relatives: [relative] }),
      [`POST ${own}/relatives/r1/answer`]: [204, null],
    })
    expect(await screen.findByText(/Dice que para ti es/)).toHaveTextContent(
      "Padrastro o madrastra"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Confirmar: Paola" })
    )
    await waitFor(() =>
      expect(sent(fetchMock, `${own}/relatives/r1/answer`)).toEqual({
        accepted: true,
      })
    )
  })

  it("asks for a relative by code and shows why it could not", async () => {
    const fetchMock = open("/perfil/familia", {
      ...signedIn({}),
      [`POST ${own}/relatives`]: [
        404,
        { message: "No encontramos a nadie con ese código." },
      ],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Agregar familiar" })
    )
    await userEvent.type(
      screen.getByLabelText("Código de su cuenta"),
      "00000005"
    )
    await userEvent.selectOptions(
      screen.getByLabelText("¿Qué es de ti?"),
      "Hermanastro o hermanastra"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Pedir que confirme" })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No encontramos a nadie"
    )
    expect(sent(fetchMock, `${own}/relatives`)).toEqual({
      code: "00000005",
      kind: "STEP_SIBLING",
    })
  })

  it("does not send a minor without the authorization", async () => {
    const fetchMock = open("/perfil/familia", {
      ...signedIn({}),
      [`POST ${own}/minors`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Agregar menor" })
    )
    await userEvent.type(
      screen.getByLabelText("Nombre completo del menor"),
      "Sofía Prueba"
    )
    fireEvent.change(screen.getByLabelText("Fecha de nacimiento"), {
      target: { value: "2015-03-10" },
    })
    await userEvent.selectOptions(
      screen.getByLabelText("¿Qué eres del menor?"),
      "Padre o madre"
    )
    const send = screen.getByRole("button", { name: "Enviar a la iglesia" })
    expect(send).toBeDisabled()
    await userEvent.click(screen.getByRole("checkbox"))
    await userEvent.click(send)
    await waitFor(() =>
      expect(sent(fetchMock, `${own}/minors`)).toEqual({
        kind: "PARENT",
        legalName: "Sofía Prueba",
        birthDate: "2015-03-10",
        authorized: true,
        policyVersion: 2,
      })
    )
  })

  it("offers to bring only a minor who is not at home yet", async () => {
    const child = { ...me, id: "h2", name: "Sofía", minor: true, self: false }
    const home = {
      name: "Casa Ejemplo",
      since: "2026-10-01T15:00:00Z",
      residents: [me],
    }
    const first = open("/perfil/familia", signedIn({ home, minors: [minor] }))
    expect(
      await screen.findByRole("button", { name: "Agregar a Sofía Prueba" })
    ).toBeVisible()
    expect(first).toHaveBeenCalled()
    cleanup()
    open(
      "/perfil/familia",
      signedIn({
        home: { ...home, residents: [me, { ...child, minorId: "m1" }] },
        minors: [minor],
      })
    )
    expect(await screen.findByText("Menor de edad")).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Agregar a Sofía Prueba" })
    ).not.toBeInTheDocument()
  })

  it("says what is missing and offers nothing else", async () => {
    open("/perfil/familia", signedIn({ needs: "CONSENT" }))
    expect(await screen.findByText(/guarde tus datos/)).toBeVisible()
    expect(
      screen.queryByRole("button", { name: /Agregar|Crear/ })
    ).not.toBeInTheDocument()
  })

  it("makes the office choose between the records that are alike", async () => {
    const found = {
      ...minor,
      status: "OPEN",
      adultId: "a1",
      adultName: "Marcela",
      adultCode: "00000001",
      self: false,
      version: 1,
      createdAt: "2026-12-20T15:00:00Z",
    }
    const similar = [{ ...minor, id: "s1", legalName: "Sofia Prueba" }]
    const fetchMock = open("/administracion/menores", {
      ...signedIn({}),
      "GET /api/v1/me": [200, pastor],
      [`GET ${cases}`]: [200, [found, { ...found, id: "m2", self: true }]],
      [`GET ${cases}/m1`]: [200, { found, similar }],
      [`POST ${cases}/m1/confirmation`]: [204, null],
    })
    await userEvent.click(
      await screen.findByRole("button", { name: "Vi el documento" })
    )
    await userEvent.type(
      await screen.findByLabelText("¿Qué documento viste?"),
      "Registro civil"
    )
    const confirm = screen.getByRole("button", { name: "Confirmar" })
    expect(confirm).toBeDisabled()
    await userEvent.click(screen.getByRole("radio", { name: /Sofia Prueba/ }))
    await userEvent.click(confirm)
    await waitFor(() =>
      expect(sent(fetchMock, `${cases}/m1/confirmation`)).toEqual({
        recordId: "s1",
        note: "Registro civil",
        version: 1,
        anyway: true,
      })
    )
  })

  const confirmed = {
    ...relative,
    status: "CONFIRMED",
    since: "2026-10-01T15:00:00Z",
  }

  it("corrects a tie with the agreement of the other person", async () => {
    const fetchMock = open("/perfil/familia", {
      ...signedIn({ relatives: [confirmed] }),
      [`POST ${own}/relatives/r1/correction`]: [204, null],
    })
    expect(
      await screen.findByText("Desde el 1 de octubre de 2026")
    ).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Corregir el parentesco con Paola" })
    )
    const send = screen.getByRole("button", { name: "Pedir que confirme" })
    expect(send).toBeDisabled()
    await userEvent.selectOptions(
      screen.getByLabelText("¿Qué es de ti?"),
      "Padre o madre"
    )
    await userEvent.click(send)
    await waitFor(() =>
      expect(sent(fetchMock, `${own}/relatives/r1/correction`)).toEqual({
        kind: "PARENT",
      })
    )
  })

  it.each([
    [false, "Confirmar cambio: Paola", true],
    [true, "Cancelar cambio", false],
  ])("answers a correction (own: %s)", async (mine, button, accepted) => {
    const fetchMock = open("/perfil/familia", {
      ...signedIn({
        relatives: [{ ...confirmed, change: { kind: "PARENT", sent: mine } }],
      }),
      [`POST ${own}/relatives/r1/correction/answer`]: [204, null],
    })
    await userEvent.click(await screen.findByRole("button", { name: button }))
    await waitFor(() =>
      expect(sent(fetchMock, `${own}/relatives/r1/correction/answer`)).toEqual({
        accepted,
      })
    )
  })

  it("shows what ended and deletes it after asking", async () => {
    const past = {
      id: "p1",
      name: "Casa Vieja",
      kind: null,
      since: "2026-01-05T15:00:00Z",
      until: "2026-10-01T15:00:00Z",
    }
    const fetchMock = open("/perfil/familia", {
      ...signedIn({ past: [past] }),
      [`DELETE ${own}/history/p1`]: [204, null],
    })
    expect(
      await screen.findByText("Del 5 de enero de 2026 al 1 de octubre de 2026")
    ).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }))
    await userEvent.click(screen.getByRole("button", { name: "Sí, borrar" }))
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        `${own}/history/p1`,
        expect.objectContaining({ method: "DELETE" })
      )
    )
  })

  it.each([
    { relatives: [relative] },
    { relatives: [{ ...confirmed, change: { kind: "PARENT", sent: false } }] },
  ])("tells at home that someone waits", async (waiting) => {
    open("/inicio", signedIn(waiting))
    expect(
      await screen.findByText("Tienes una solicitud de familia u hogar")
    ).toBeVisible()
  })
})

describe("the account that runs the platform", () => {
  const boss: Record<string, Reply> = {
    "GET /bff/session": session(true),
    "GET /api/v1/me": [
      200,
      {
        ...pastor,
        displayName: "Kandres",
        roles: ["SUPER_ADMIN"],
        communityAccess: false,
        caresAtHome: false,
        attendsNeeds: false,
      },
    ],
  }

  it("looks at the community without being asked to take part", async () => {
    const fetchMock = open("/inicio", boss)
    expect(
      await screen.findByRole("heading", {
        name: "Cuidas la comunidad sin participar",
      })
    ).toBeVisible()
    expect(screen.queryByText("Todo a su tiempo")).toBeNull()
    expect(screen.getAllByRole("link", { name: "Agenda" })[0]).toBeVisible()
    const asked = fetchMock.mock.calls.map(([url]) => url)
    for (const place of ["/community/", "connections", "assigned-visits"])
      expect(asked.filter((url) => url.includes(place))).toEqual([])
  })

  it("reads the hymnal as anyone who signed in", async () => {
    const folder = "/himnario/secreta"
    const replies: Record<string, Reply> = {
      ...boss,
      "GET /api/v1/me/hymnal": [200, { folder }],
      [`GET ${folder}/indice.json`]: [
        200,
        { pages: 1, hymns: [{ number: 1, title: "Primero", page: 1 }] },
      ],
    }
    open("/himnario", replies)
    await userEvent.click(await screen.findByRole("link", { name: /Primero/ }))
    expect(
      await screen.findByRole("heading", { name: /Primero/ })
    ).toBeVisible()
    expect(screen.queryByText("Cuidas la comunidad sin participar")).toBeNull()
  })

  it("tries the assistant before opening it to the community", async () => {
    open("/asistente", {
      ...boss,
      "GET /api/v1/me/assistant": [
        200,
        {
          need: null,
          title: "DeepSeek Flash",
          company: "DeepSeek",
          pausedUntil: null,
          requests: [],
        },
      ],
    })
    expect(await screen.findByLabelText("Tu pregunta")).toBeVisible()
    expect(screen.queryByText(/con tu cuenta personal/)).toBeNull()
  })

  it("does not open where people take part", async () => {
    open("/oracion/mias", boss)
    expect(await screen.findByText(/con tu cuenta personal/)).toBeVisible()
  })

  it("takes away a prayer that the community already reads", async () => {
    const fetchMock = open("/oracion", {
      ...boss,
      "GET /api/v1/admin/prayers/published": [
        200,
        [
          {
            id: "p1",
            audience: "COMMUNITY",
            text: "Por mi vecina Rosa",
            thanks: null,
            author: "Ana",
            anonymous: false,
            own: false,
            flagged: false,
            createdAt: "2026-12-28T15:00:00Z",
            version: 2,
          },
        ],
      ],
      "POST /api/v1/admin/prayers/p1/return": [204, null],
    })
    expect(await screen.findByText("Por mi vecina Rosa")).toBeVisible()
    expect(screen.queryByRole("link", { name: "Tus peticiones" })).toBeNull()
    expect(
      screen.queryByRole("button", { name: "Guardar en mi lista" })
    ).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Quitar de la comunidad" })
    )
    await userEvent.type(
      screen.getByLabelText("¿Por qué la quitas?"),
      "Nombra a otra persona"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Quitar de la comunidad" })
    )
    const sent = fetchMock.mock.calls.find(([url]) => url.endsWith("/return"))
    expect(JSON.parse(String(sent?.[1]?.body))).toEqual({
      version: 2,
      reason: "Nombra a otra persona",
    })
  })

  it("sees who appears on the map without marking a home", async () => {
    const fetchMock = open("/comunidad/cerca", {
      ...boss,
      "GET /api/v1/admin/nearby": [
        200,
        {
          people: [
            {
              accountId: "a1",
              displayName: "Ana",
              neighborhood: "Meléndez",
              point: { latitude: 3.37, longitude: -76.53 },
            },
            {
              accountId: "a2",
              displayName: "Beto",
              neighborhood: null,
              point: { latitude: 3.45, longitude: -76.52 },
            },
          ],
          more: false,
        },
      ],
    })
    expect(
      await screen.findByRole("heading", { name: "2 personas" })
    ).toBeVisible()
    await userEvent.type(
      screen.getByLabelText("Buscar por nombre o barrio"),
      "melendez"
    )
    expect(screen.getByText("Ana")).toBeVisible()
    expect(screen.queryByText("Beto")).toBeNull()
    expect(screen.queryByText(/Tu casa/)).toBeNull()
    expect(
      fetchMock.mock.calls.some(([url]) => url.includes("/me/nearby"))
    ).toBe(false)
    await userEvent.click(
      screen.getByRole("button", { name: "Alrededor de un punto" })
    )
    expect(screen.getByText(/Toca un lugar del mapa/)).toBeVisible()
    expect(screen.getByLabelText("100 m")).toBeVisible()
    expect(screen.queryByText("Ana")).toBeNull()
  })

  it("chooses who knows which account is theirs", async () => {
    const audience = "/api/v1/admin/super-admin-audience"
    const secretary = {
      id: "s1",
      displayName: "Ximena",
      code: "0000BBBB",
      roles: ["SECRETARY"],
      chosen: false,
    }
    const saved = { roles: [], people: [{ ...secretary, chosen: true }] }
    const fetchMock = open("/administracion/roles", {
      ...boss,
      [`GET ${people}?query=`]: [200, [ana]],
      [`GET ${audience}`]: [
        200,
        { roles: ["CHURCH_ADMIN"], people: [secretary] },
      ],
      [`PUT ${audience}`]: [200, saved],
    })
    await userEvent.click(
      await screen.findByLabelText("Administrador de la iglesia")
    )
    expect(screen.getByText(/Nadie sabrá quién eres/)).toBeVisible()
    await userEvent.click(screen.getByLabelText("Ximena"))
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByText("Quedó guardado.")).toBeVisible()
    const sent = fetchMock.mock.calls.find(([, init]) => init?.method === "PUT")
    expect(JSON.parse(String(sent?.[1]?.body))).toEqual({
      roles: [],
      people: ["s1"],
    })
  })

  it("keeps only the security of the account in its profile", async () => {
    open("/perfil", boss)
    expect(await screen.findByRole("link", { name: "Seguridad" })).toBeVisible()
    expect(screen.queryByRole("link", { name: "Tus datos" })).toBeNull()
    expect(
      screen.queryByRole("link", { name: "Usar una invitación" })
    ).toBeNull()
  })
})

describe("near you", () => {
  const own = "/api/v1/me/nearby"
  const home = { latitude: 3.3712, longitude: -76.5304 }
  const near = {
    accountId: "a1",
    displayName: "Luis",
    neighborhood: "Laureles",
    point: { latitude: 3.3715, longitude: -76.5301 },
    closeness: "STEPS",
  }
  const signedIn = (answer: object): Record<string, Reply> => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, { ...pastor, communityAccess: true }],
    [`GET ${own}`]: [200, answer],
  })

  it("lists who lives near by steps, and keeps working without a map", async () => {
    const far = { ...near, accountId: "a2", displayName: "Eva" }
    const fetchMock = open("/comunidad/cerca", {
      ...signedIn({ need: null, home }),
      "GET /api/v1/community/nearby?within=ONE_KM": [
        200,
        { found: [near, { ...far, closeness: "ONE_KM" }], more: true },
      ],
      "GET /api/v1/community/nearby?within=STEPS": [
        200,
        { found: [near], more: false },
      ],
    })
    expect(await screen.findByRole("link", { name: /Eva/ })).toHaveAttribute(
      "href",
      "/comunidad/personas/a2"
    )
    expect(screen.getByText(/A unos pasos/)).toBeVisible()
    expect(screen.getByText(/Hay más personas/)).toBeVisible()
    expect(await screen.findByText(/no pudo mostrar el mapa/)).toBeVisible()
    const box = screen.getByRole("searchbox", {
      name: "Buscar por nombre o barrio",
    })
    await userEvent.type(box, "évA")
    expect(screen.queryByRole("link", { name: /Luis/ })).toBeNull()
    expect(screen.getByRole("link", { name: /Eva/ })).toBeVisible()
    await userEvent.clear(box)
    await userEvent.type(box, "Granada")
    expect(screen.getByText(/Nadie de la lista/)).toBeVisible()
    await userEvent.clear(box)
    await userEvent.click(screen.getByRole("radio", { name: "Mi cuadra" }))
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: /Eva/ })).toBeNull()
    )
    expect(await screen.findByRole("link", { name: /Luis/ })).toBeVisible()
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/community/nearby?within=STEPS",
      expect.anything()
    )
  })

  it("does not search while the person does not appear", async () => {
    const fetchMock = open(
      "/comunidad/cerca",
      signedIn({ need: "APPEAR", home })
    )
    expect(await screen.findByText(/todos se ven entre sí/)).toBeVisible()
    expect(
      fetchMock.mock.calls.some(([url]) => url.includes("/community/nearby"))
    ).toBe(false)
  })

  it("asks for the home before anything else", async () => {
    open("/comunidad/cerca", signedIn({ need: "HOME", home: null }))
    expect(
      await screen.findByRole("button", { name: "Vivo aquí" })
    ).toBeDisabled()
    expect(screen.getByText(/Nadie ve tu casa/)).toBeVisible()
  })
})

describe("notices", () => {
  const notice = {
    id: "n2",
    kind: "URGENT_REPORT",
    title: "Denuncia urgente",
    text: "Hay una denuncia urgente por revisar.",
    createdAt: "2026-12-26T15:00:00.123456Z",
    read: false,
  }
  const inbox = (more: Record<string, Reply> = {}) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, pastor] as Reply,
    "GET /api/v1/me/notices": [
      200,
      {
        unread: 1,
        notices: [
          notice,
          { ...notice, id: "n1", kind: "NEW", title: "Algo nuevo", read: true },
        ],
      },
    ] as Reply,
    "PUT /api/v1/me/notices/read": [204, null] as Reply,
    ...more,
  })

  it("counts what is not read, and opening the list reads it", async () => {
    const fetchMock = open("/perfil/manual", inbox())
    await userEvent.click(
      await screen.findByRole("link", { name: "Avisos, 1 sin leer" })
    )
    expect(
      await screen.findByRole("link", { name: /Denuncia urgente.*nuevo/ })
    ).toHaveAttribute("href", "/administracion/denuncias")
    // One that this version does not know can be read, but leads nowhere.
    expect(screen.getByText("Algo nuevo")).toBeVisible()
    expect(screen.queryByRole("link", { name: /Algo nuevo/ })).toBeNull()
    expect(await screen.findByRole("link", { name: "Avisos" })).toBeVisible()
    const read = fetchMock.mock.calls.filter(([url]) => url.endsWith("/read"))
    expect(read).toHaveLength(1)
    expect(read[0][1]?.body).toBe(JSON.stringify({ until: notice.createdAt }))
  })

  it("tells who asked for a correction where to see it", async () => {
    const told = (kind: string, title: string) => ({
      ...notice,
      id: kind,
      kind,
      title,
    })
    open(
      "/avisos",
      inbox({
        "GET /api/v1/me/notices": [
          200,
          {
            unread: 2,
            notices: [
              told("DATA_ANSWERED", "Respuesta sobre tus datos"),
              told("DATA_CHANGED", "Tus datos cambiaron"),
            ],
          },
        ],
      })
    )
    for (const name of [/Respuesta sobre tus datos/, /Tus datos cambiaron/])
      expect(await screen.findByRole("link", { name })).toHaveAttribute(
        "href",
        "/perfil/datos"
      )
  })

  it("lets each person keep a subject off their phone", async () => {
    const choice = (topic: string, title: string, office: boolean) => ({
      topic,
      title,
      text: `Sobre ${title}.`,
      office,
      on: true,
    })
    const replies = {
      ...inbox(),
      "GET /api/v1/me": [200, { ...visitor, displayName: "Ana" }] as Reply,
      "GET /api/v1/me/notice-choices": [
        200,
        [choice("PRAYER", "Oración", false), choice("OFFICE", "Tareas", true)],
      ] as Reply,
      "PUT /api/v1/me/notice-choices/PRAYER": [204, null] as Reply,
    }
    const fetchMock = open("/avisos", replies)
    await userEvent.click(
      await screen.findByRole("link", { name: /Elegir qué avisos/ })
    )
    const prayer = await screen.findByRole("switch", { name: "Oración" })
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute(
      "href",
      "/avisos"
    )
    expect(prayer).toBeChecked()
    // It is for who has a role in the office.
    expect(screen.queryByRole("switch", { name: "Tareas" })).toBeNull()
    await userEvent.click(prayer)
    await waitFor(() => expect(prayer).not.toBeChecked())
    const sent = fetchMock.mock.calls.find(([url]) => url.endsWith("/PRAYER"))
    expect(sent?.[1]?.body).toBe(JSON.stringify({ on: false }))
  })

  it("is not there without a session", async () => {
    const fetchMock = open("/agenda", {
      "GET /bff/session": session(false),
      "GET /api/v1/events?cancelled=true": [200, []],
    })
    expect(await screen.findByText(/Todavía no hay/)).toBeVisible()
    expect(screen.queryByRole("link", { name: /Avisos/ })).toBeNull()
    expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain(
      "/api/v1/me/notices"
    )
  })
})

describe("visits", () => {
  const visit = {
    id: "v1",
    name: "Olga Prueba",
    status: "REQUESTED",
    visitor: null,
    createdAt: "2026-12-26T15:00:00Z",
    version: 1,
  }
  const signedIn = (more: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, pastor] as Reply,
    "GET /api/v1/me/visit": [200, { visit: null }] as Reply,
    "GET /api/v1/me/assigned-visits": [200, []] as Reply,
    ...more,
  })
  const urls = (mock: ReturnType<typeof open>) =>
    mock.mock.calls.map(([url]) => url)

  it("opens an address only when it is asked for", async () => {
    const address = "/api/v1/me/assigned-visits/v1/address"
    const fetchMock = open(
      "/perfil/visitas",
      signedIn({
        "GET /api/v1/me/assigned-visits": [
          200,
          [{ ...visit, status: "ASSIGNED" }],
        ],
        [`GET ${address}`]: [
          200,
          { address: "Calle Inventada 1", phone: null },
        ],
      })
    )
    const read = await screen.findByRole("button", { name: "Ver la dirección" })
    expect(urls(fetchMock)).not.toContain(address)
    await userEvent.click(read)
    expect(await screen.findByText("Calle Inventada 1")).toBeVisible()
    expect(screen.getByText(/No ha autorizado/)).toBeVisible()
  })

  const personal = {
    phone: "3001234567",
    neighborhood: null,
    about: "Hola",
    address: null as string | null,
    birthDate: null,
  }
  const asking = (address: string | null, status = "GIVEN") =>
    signedIn({
      "GET /api/v1/me/data": [
        200,
        { personal: { ...personal, address }, official: null, requests: [] },
      ],
      "GET /api/v1/me/privacy": [
        200,
        {
          policyVersion: 1,
          choices: [{ purpose: "PERSONAL_DATA", status, requires: null }],
          history: [],
        },
      ],
      "PUT /api/v1/me/data": [200, {}],
      "POST /api/v1/me/visit": [204, null],
    })
  const changes = (mock: ReturnType<typeof open>) =>
    mock.mock.calls
      .filter(([, options]) => ["PUT", "POST"].includes(options?.method ?? ""))
      .map(([url, options]) => [options?.method, url])

  it("keeps the address written there and asks for the visit", async () => {
    const fetchMock = open("/perfil/visitas", asking(null))
    const field = await screen.findByLabelText("¿A qué dirección vamos?")
    const button = screen.getByRole("button", {
      name: "Quiero que me visiten",
    })
    expect(button).toBeDisabled()
    await userEvent.type(field, "Calle Inventada 1")
    await userEvent.click(button)
    await waitFor(() =>
      expect(changes(fetchMock)).toEqual([
        ["PUT", "/api/v1/me/data"],
        ["POST", "/api/v1/me/visit"],
      ])
    )
    const saved = fetchMock.mock.calls.find(([, o]) => o?.method === "PUT")
    expect(JSON.parse(String(saved?.[1]?.body))).toEqual({
      ...personal,
      address: "Calle Inventada 1",
    })
  })

  it("does not save again an address that is already known", async () => {
    const fetchMock = open("/perfil/visitas", asking("Calle Inventada 1"))
    expect(await screen.findByText("Calle Inventada 1")).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Quiero que me visiten" })
    )
    await waitFor(() =>
      expect(changes(fetchMock)).toEqual([["POST", "/api/v1/me/visit"]])
    )
  })

  it("asks for the permission before the address", async () => {
    open("/perfil/visitas", asking(null, "NOT_GIVEN"))
    expect(
      await screen.findByRole("switch", { name: "Guardar mis datos" })
    ).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Quiero que me visiten" })
    ).toBeNull()
  })

  it("lets the office choose who goes", async () => {
    const chosen = "/api/v1/admin/visits/v1/visitor"
    const fetchMock = open(
      "/administracion/visitas",
      signedIn({
        "GET /api/v1/admin/visits": [200, [visit]],
        [`PUT ${chosen}`]: [204, null],
      })
    )
    await userEvent.type(
      await screen.findByLabelText("Código de quien va"),
      "00000005"
    )
    expect(screen.queryByRole("button", { name: "Ya se hizo" })).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Asignar la visita" })
    )
    await waitFor(() => expect(urls(fetchMock)).toContain(chosen))
    const sent = fetchMock.mock.calls.find(([url]) => url === chosen)
    expect(JSON.parse(String(sent?.[1]?.body))).toEqual({
      code: "00000005",
      version: 1,
    })
  })
})

describe("church administrator", () => {
  it("chooses who serves and opens nothing else of the office", async () => {
    open("/perfil", {
      "GET /bff/session": session(true),
      "GET /api/v1/me": [
        200,
        {
          ...visitor,
          displayName: "Rebeca",
          verification: "VERIFIED",
          communityAccess: true,
          roles: ["CHURCH_ADMIN"],
          grantableRoles: ["PASTOR", "SECRETARY", "GROUP_LEADER"],
        },
      ],
    })
    expect(
      (await screen.findAllByRole("link", { name: /Personas y roles/ }))[0]
    ).toBeVisible()
    expect(
      screen.getAllByRole("link", { name: /Grupos, ministerios y sectores/ })[0]
    ).toBeVisible()
    for (const closed of [/Fichas/, /Denuncias/, /Propuestas de grupos/]) {
      expect(screen.queryByRole("link", { name: closed })).toBeNull()
    }
    expect(screen.getAllByText("Administrador de la iglesia")[0]).toBeVisible()
  })
})

describe("prayer", () => {
  const board = "/api/v1/community/prayers"
  const own = "/api/v1/me/prayers"
  const queue = "/api/v1/admin/prayers"
  const shared = {
    id: "p1",
    text: "Por mi trabajo",
    thanks: null,
    author: null,
    group: null,
    until: "2099-01-01T12:00:00Z",
    own: false,
    saved: false,
  }
  const signedIn = (more: Record<string, Reply>, account: object = pastor) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    ...more,
  })
  const sentTo = (mock: ReturnType<typeof open>, method: string, url: string) =>
    mock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => (init?.body ? JSON.parse(String(init.body)) : null))

  it("keeps a request in the private list and never shows a count", async () => {
    const fetchMock = open(
      "/oracion",
      signedIn(
        {
          [`GET ${board}`]: [200, { prayers: [shared], reminded: false }],
          [`PUT ${board}/p1/saved`]: [204, null],
          [`POST ${board}/p1/flag`]: [204, null],
          "PUT /api/v1/me/prayer-reminder": [204, null],
        },
        { ...pastor, communityAccess: true }
      )
    )
    expect(await screen.findByText("Alguien de la comunidad")).toBeVisible()
    expect(screen.getByText(/Nadie sabe qué guardas/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Guardar en mi lista" })
    )
    await waitFor(() =>
      expect(sentTo(fetchMock, "PUT", `${board}/p1/saved`)).toHaveLength(1)
    )
    await userEvent.click(screen.getByLabelText("Recordarme los lunes"))
    await waitFor(() =>
      expect(sentTo(fetchMock, "PUT", "/api/v1/me/prayer-reminder")).toEqual([
        { wanted: true },
      ])
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Pedir revisión" })
    )
    expect(sentTo(fetchMock, "POST", `${board}/p1/flag`)).toHaveLength(0)
    await userEvent.click(
      screen.getByRole("button", { name: "Sí, pedir revisión" })
    )
    expect(await screen.findByText(/Un pastor la leerá de nuevo/)).toBeVisible()
    await userEvent.click(screen.getByLabelText("Ver solo mi lista"))
    expect(screen.getByText(/Tu lista está vacía/)).toBeVisible()
  })

  it("asks who reads it before sending it", async () => {
    const fetchMock = open(
      "/oracion/mias",
      signedIn(
        { [`GET ${own}`]: [200, []], [`POST ${own}`]: [201, {}] },
        visitor
      )
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Escribir una petición" })
    )
    await userEvent.type(screen.getByLabelText("Tu petición"), "Por mi salud")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Elige quién")
    const audience = screen.getByLabelText("¿Quién puede leerla?")
    // Whoever is not verified cannot publish to the community.
    expect(audience).not.toHaveTextContent("comunidad")
    await userEvent.selectOptions(audience, "PASTORS")
    await userEvent.click(screen.getByLabelText("No mostrar mi nombre"))
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(sentTo(fetchMock, "POST", own)).toEqual([
        {
          audience: "PASTORS",
          groupId: null,
          anonymous: true,
          text: "Por mi salud",
          thanks: "",
        },
      ])
    )
  })

  it("shares a request with one group and says so to its people", async () => {
    const fetchMock = open(
      "/oracion/mias",
      signedIn({
        [`GET ${own}`]: [200, []],
        "GET /api/v1/me/prayer-groups": [200, [{ id: "g1", name: "Norte" }]],
        [`POST ${own}`]: [201, {}],
        [`GET ${board}`]: [
          200,
          { prayers: [{ ...shared, group: "Norte" }], reminded: false },
        ],
      })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Escribir una petición" })
    )
    await screen.findByRole("option", { name: "Mi grupo: Norte" })
    await userEvent.selectOptions(
      screen.getByLabelText("¿Quién puede leerla?"),
      "Mi grupo: Norte"
    )
    expect(screen.getByText(/Nadie la revisa antes/)).toBeVisible()
    await userEvent.type(screen.getByLabelText("Tu petición"), "Por mi mamá")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(sentTo(fetchMock, "POST", own)).toEqual([
        {
          audience: "GROUP",
          groupId: "g1",
          anonymous: false,
          text: "Por mi mamá",
          thanks: "",
        },
      ])
    )
  })

  it("names the group that reads each request", async () => {
    open(
      "/oracion",
      signedIn(
        {
          [`GET ${board}`]: [
            200,
            { prayers: [{ ...shared, group: "Norte" }], reminded: false },
          ],
        },
        { ...pastor, communityAccess: true }
      )
    )
    expect(await screen.findByText("Solo la ve tu grupo: Norte")).toBeVisible()
    expect(screen.getByText("Alguien del grupo")).toBeVisible()
  })

  it("tells the author what to change and deletes only after asking", async () => {
    const fetchMock = open(
      "/oracion/mias",
      signedIn({
        [`GET ${own}`]: [
          200,
          [
            {
              ...shared,
              audience: "COMMUNITY",
              anonymous: false,
              status: "RETURNED",
              note: "Quita el nombre",
              until: null,
              createdAt: "2026-12-26T15:00:00Z",
              version: 2,
            },
          ],
        ],
        [`DELETE ${own}/p1`]: [204, null],
      })
    )
    expect(
      await screen.findByText("Hay algo por cambiar: Quita el nombre")
    ).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }))
    expect(sentTo(fetchMock, "DELETE", `${own}/p1`)).toHaveLength(0)
    await userEvent.click(screen.getByRole("button", { name: "Sí, borrar" }))
    await waitFor(() =>
      expect(sentTo(fetchMock, "DELETE", `${own}/p1`)).toHaveLength(1)
    )
  })

  it("lets a pastor publish or return, but never their own", async () => {
    const waiting = {
      ...shared,
      audience: "COMMUNITY",
      author: "Paola",
      anonymous: false,
      flagged: false,
      createdAt: "2026-12-26T15:00:00Z",
      version: 1,
    }
    const fetchMock = open(
      "/administracion/oracion",
      signedIn({
        [`GET ${queue}`]: [
          200,
          [waiting, { ...waiting, id: "p2", text: "La mía", own: true }],
        ],
        [`POST ${queue}/p1/return`]: [204, null],
      })
    )
    expect(
      await screen.findByText("La tuya la debe revisar otra persona.")
    ).toBeVisible()
    expect(screen.getAllByRole("button", { name: "Publicar" })).toHaveLength(1)
    await userEvent.click(screen.getByRole("button", { name: "Devolver" }))
    await userEvent.type(
      screen.getByLabelText("¿Qué debe cambiar?"),
      "Quita el nombre"
    )
    await userEvent.click(screen.getByRole("button", { name: "Devolver" }))
    await waitFor(() =>
      expect(sentTo(fetchMock, "POST", `${queue}/p1/return`)).toEqual([
        { version: 1, reason: "Quita el nombre" },
      ])
    )
  })
})

describe("groups", () => {
  const member = {
    ...visitor,
    displayName: "Ana",
    verification: "VERIFIED",
    communityAccess: true,
  }
  const signedIn = (account: object, replies: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    ...replies,
  })
  const calls = (mock: ReturnType<typeof open>, method: string, url: string) =>
    mock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => (init?.body ? JSON.parse(init.body as string) : null))
  const norte = {
    id: "g1",
    name: "Grupo Prueba",
    about: "Leemos la Biblia y oramos",
    zone: "Centro",
    day: "THURSDAY",
    time: "19:30",
    spots: 2,
    leaders: ["Marcela"],
    status: null,
    leading: false,
  }
  const own = {
    ...norte,
    capacity: 8,
    host: "Gloria",
    hostAgreed: true,
    place: null,
    state: "OFFICIAL",
    paused: false,
    pausedWhy: null,
    note: null,
    hosting: false,
    proposed: false,
    waiting: 0,
    chat: null,
    version: 3,
  }
  const board = "/api/v1/community/groups"
  const mine = "/api/v1/me/groups"

  it("asks to join, and explains who will see the address", async () => {
    const fetchMock = open(
      "/grupos",
      signedIn(member, {
        [`GET ${board}`]: [
          200,
          {
            groups: [norte, { ...norte, id: "g2", name: "Lleno", spots: 0 }],
            need: null,
          },
        ],
        [`POST ${board}/g1/membership`]: [204, null],
      })
    )
    expect(await screen.findAllByText(/Centro. Jueves, 7:30/)).toHaveLength(2)
    expect(screen.queryByLabelText("Pedir ingreso a Lleno")).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Pedir ingreso a Grupo Prueba" })
    )
    await userEvent.type(screen.getByLabelText(/Mensaje para el líder/), "Hola")
    await userEvent.click(
      screen.getByRole("button", { name: "Enviar solicitud" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${board}/g1/membership`)).toEqual([
        { message: "Hola" },
      ])
    )
  })

  it("says what is missing before joining", async () => {
    open(
      "/grupos",
      signedIn(member, {
        [`GET ${board}`]: [200, { groups: [norte], need: "ADULT" }],
      })
    )
    expect(
      await screen.findByRole("link", { name: "Ir a Tus datos" })
    ).toHaveAttribute("href", "/perfil/datos")
    expect(screen.queryByRole("button", { name: /Pedir ingreso/ })).toBeNull()
  })

  it("proposes one in the home of someone else without sending an address", async () => {
    const fetchMock = open(
      "/grupos/mios",
      signedIn(member, {
        [`GET ${board}`]: [200, { groups: [], need: null }],
        [`GET ${mine}`]: [200, []],
        "POST /api/v1/groups/proposals": [201, { id: "g9" }],
      })
    )
    const write = async (label: string, text: string) =>
      userEvent.type(screen.getByLabelText(label), text)
    await userEvent.click(
      await screen.findByRole("button", { name: "Proponer un grupo" })
    )
    await write("Nombre del grupo", "Grupo Sur")
    await write("De qué se trata", "Leemos y oramos juntos")
    await write("Barrio", "Sur")
    await userEvent.selectOptions(screen.getByLabelText("Día"), "Viernes")
    fireEvent.change(screen.getByLabelText("Hora"), {
      target: { value: "19:00" },
    })
    await write("Tu dirección", "Calle falsa 123")
    await userEvent.click(screen.getByLabelText("En casa de otra persona"))
    const send = screen.getByRole("button", { name: "Enviar propuesta" })
    await userEvent.click(send)
    expect(await screen.findByRole("alert")).toHaveTextContent("código")
    await write("Código de esa persona", "0000AAAA")
    await userEvent.click(send)
    await waitFor(() =>
      expect(calls(fetchMock, "POST", "/api/v1/groups/proposals")).toEqual([
        {
          name: "Grupo Sur",
          about: "Leemos y oramos juntos",
          zone: "Sur",
          day: "FRIDAY",
          time: "19:00",
          capacity: 10,
          rhythm: "EVERY_WEEK",
          hostCode: "0000AAAA",
          place: "",
        },
      ])
    )
  })

  it("shows the address inside, and lets the host decide", async () => {
    const fetchMock = open(
      "/grupos/mios",
      signedIn(member, {
        [`GET ${board}`]: [200, { groups: [], need: null }],
        [`GET ${mine}`]: [
          200,
          [
            { ...own, status: "IN", place: "Calle falsa 123" },
            {
              ...own,
              id: "g2",
              name: "En mi casa",
              state: "PROPOSED",
              hosting: true,
              hostAgreed: false,
            },
          ],
        ],
        "PUT /api/v1/groups/g2/hosting": [204, null],
        [`DELETE ${board}/g1/membership`]: [204, null],
      })
    )
    expect(await screen.findByText("Calle falsa 123")).toBeVisible()
    await userEvent.type(screen.getByLabelText("Tu dirección"), "Calle 9")
    await userEvent.click(
      screen.getByRole("button", { name: "Sí, recibirlo en mi casa" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", "/api/v1/groups/g2/hosting")).toEqual([
        { place: "Calle 9" },
      ])
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Salir del grupo" })
    )
    await userEvent.click(screen.getByRole("button", { name: "Sí, salir" }))
    await waitFor(() =>
      expect(calls(fetchMock, "DELETE", `${board}/g1/membership`)).toHaveLength(
        1
      )
    )
  })

  it("lets the leader accept who asked", async () => {
    const members = "/api/v1/groups/g1/members"
    const fetchMock = open(
      "/grupos/g1/personas",
      signedIn(member, {
        [`GET ${mine}`]: [200, [{ ...own, leading: true, waiting: 1 }]],
        [`GET ${members}`]: [
          200,
          [
            {
              accountId: "a1",
              name: "Beto",
              code: "0000BETO",
              status: "ASKED",
              message: "Vivo cerca",
              since: "2026-12-27T15:00:00Z",
            },
          ],
        ],
        [`POST ${members}/a1/answer`]: [204, null],
      })
    )
    expect(await screen.findByText("Vivo cerca")).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Aceptar a Beto" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${members}/a1/answer`)).toEqual([
        { accepted: true },
      ])
    )
  })

  const meetings = "/api/v1/groups/g1/meetings"
  const meeting = {
    day: "2099-01-01",
    time: "19:30",
    topic: null,
    extra: false,
    cancelled: false,
    going: null,
    replies: null,
  }

  it("lets each one say whether they go, and nothing else", async () => {
    const fetchMock = open(
      "/grupos/g1/reuniones",
      signedIn(member, {
        [`GET ${mine}`]: [200, [{ ...own, status: "IN" }]],
        [`GET ${meetings}`]: [
          200,
          {
            meetings: [
              { ...meeting, going: true },
              { ...meeting, day: "2099-01-08", cancelled: true },
            ],
            leading: false,
            member: true,
          },
        ],
        [`PUT ${meetings}/2099-01-01/attendance`]: [204, null],
        [`DELETE ${meetings}/2099-01-01/attendance`]: [204, null],
      })
    )
    expect(await screen.findByText("Cancelada")).toBeVisible()
    expect(screen.getAllByRole("button", { name: "Voy a ir" })).toHaveLength(1)
    expect(screen.queryByRole("button", { name: "Cambiar" })).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "No puedo" }))
    await waitFor(() =>
      expect(
        calls(fetchMock, "PUT", `${meetings}/2099-01-01/attendance`)
      ).toEqual([{ going: false }])
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Quitar mi respuesta" })
    )
    await waitFor(() =>
      expect(
        calls(fetchMock, "DELETE", `${meetings}/2099-01-01/attendance`)
      ).toHaveLength(1)
    )
  })

  it("lets the leader add and cancel meetings, and read who goes", async () => {
    const fetchMock = open(
      "/grupos/g1/reuniones",
      signedIn(member, {
        [`GET ${mine}`]: [200, [{ ...own, leading: true }]],
        [`GET ${meetings}`]: [
          200,
          {
            meetings: [
              {
                ...meeting,
                topic: "Salmo 23",
                replies: { going: ["Beto", "Carla"], notGoing: ["Darío"] },
              },
            ],
            leading: true,
            member: false,
          },
        ],
        [`PUT ${meetings}/2099-01-01`]: [204, null],
        [`PUT ${meetings}/2099-01-03`]: [204, null],
      })
    )
    expect(await screen.findByText("Van 2: Beto, Carla")).toBeVisible()
    expect(screen.getByText("No pueden: Darío")).toBeVisible()
    expect(screen.queryByRole("button", { name: "Voy a ir" })).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Cancelar reunión" })
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Sí, cancelarla" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", `${meetings}/2099-01-01`)).toEqual([
        { time: "19:30", topic: "Salmo 23", cancelled: true },
      ])
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Agregar una reunión" })
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(screen.getByText("Elige la fecha y la hora.")).toBeVisible()
    fireEvent.change(screen.getByLabelText("Fecha"), {
      target: { value: "2099-01-03" },
    })
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", `${meetings}/2099-01-03`)).toEqual([
        { time: "19:30", topic: "", cancelled: false },
      ])
    )
  })

  it("says why a group is paused only to its leader", async () => {
    open(
      "/grupos/mios",
      signedIn(member, {
        [`GET ${board}`]: [200, { groups: [], need: null }],
        [`GET ${mine}`]: [
          200,
          [
            { ...own, paused: true, leading: true, pausedWhy: "Falta alguien" },
            { ...own, id: "g2", paused: true, status: "IN" },
          ],
        ],
      })
    )
    expect(
      await screen.findByText(
        "La iglesia lo suspendió por ahora: Falta alguien"
      )
    ).toBeVisible()
    expect(screen.getByText("La iglesia lo suspendió por ahora")).toBeVisible()
    expect(screen.queryByRole("link", { name: "Reuniones" })).toBeNull()
  })

  it("lets a pastor pause a group and change who leads it", async () => {
    const queue = "/api/v1/admin/groups"
    const official = {
      ...norte,
      capacity: 8,
      people: 3,
      paused: false,
      pausedWhy: null,
      own: false,
      version: 2,
    }
    const fetchMock = open(
      "/administracion/propuestas",
      signedIn(pastor, {
        [`GET ${queue}`]: [200, []],
        [`GET ${queue}/official`]: [
          200,
          [
            official,
            {
              ...official,
              id: "g2",
              name: "Sur",
              paused: true,
              pausedWhy: "Vacaciones",
              own: true,
            },
          ],
        ],
        [`POST ${queue}/g1/pause`]: [204, null],
        [`PUT ${queue}/g1/leader`]: [204, null],
      })
    )
    expect(await screen.findByText("Suspendido: Vacaciones")).toBeVisible()
    expect(screen.queryByRole("button", { name: "Reactivar Sur" })).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Suspender Grupo Prueba" })
    )
    await userEvent.type(
      screen.getByLabelText("¿Por qué se suspende?"),
      "Falta alguien"
    )
    await userEvent.click(screen.getByRole("button", { name: "Sí, suspender" }))
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${queue}/g1/pause`)).toEqual([
        { version: 2, reason: "Falta alguien" },
      ])
    )
    await userEvent.click(
      await screen.findByRole("button", {
        name: "Cambiar líder de Grupo Prueba",
      })
    )
    await userEvent.type(
      screen.getByLabelText("Código del nuevo líder"),
      "0000BETO"
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Sí, cambiar líder" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", `${queue}/g1/leader`)).toEqual([
        { code: "0000BETO" },
      ])
    )
  })

  it("shows the WhatsApp group to who is in, and lets the leader set it", async () => {
    const link = "https://chat.whatsapp.com/ABCDEF123456"
    const fetchMock = open(
      "/grupos/mios",
      signedIn(member, {
        [`GET ${mine}`]: [
          200,
          [
            { ...own, status: "IN", chat: link },
            { ...own, id: "g2", name: "Sur", leading: true },
          ],
        ],
        "PUT /api/v1/groups/g2/chat": [204, null],
      })
    )
    const open1 = await screen.findByRole("link", {
      name: "Abrir el grupo de WhatsApp de Grupo Prueba",
    })
    expect(open1).toHaveAttribute("href", link)
    expect(open1).toHaveAttribute("rel", "noopener noreferrer")
    expect(screen.getByText(/verán tu número/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Grupo de WhatsApp" })
    )
    await userEvent.type(
      screen.getByLabelText("Enlace del grupo de WhatsApp"),
      link
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", "/api/v1/groups/g2/chat")).toEqual([
        { link },
      ])
    )
  })

  it("lets a pastor approve only with a home, and never their own", async () => {
    const queue = "/api/v1/admin/groups"
    const waiting = {
      ...own,
      proposer: "Marcela",
      place: "Calle falsa 123",
      own: false,
      neighbors: [{ name: "Grupo Centro", spots: 1 }],
      createdAt: "2026-12-27T15:00:00Z",
      version: 1,
    }
    const fetchMock = open(
      "/administracion/propuestas",
      signedIn(pastor, {
        [`GET ${queue}`]: [
          200,
          [
            waiting,
            { ...waiting, id: "g2", hostAgreed: false, place: null },
            { ...waiting, id: "g3", own: true },
          ],
        ],
        [`POST ${queue}/g1/approval`]: [204, null],
      })
    )
    expect(
      await screen.findByText("La tuya la debe revisar otra persona.")
    ).toBeVisible()
    expect(screen.getAllByText(/Grupo Centro \(queda 1 cupo\)/)).toHaveLength(3)
    const approve = screen.getAllByRole("button", { name: "Aprobar" })
    expect(approve).toHaveLength(1)
    await userEvent.click(approve[0])
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${queue}/g1/approval`)).toEqual([
        { version: 1 },
      ])
    )
  })
})

describe("volunteering", () => {
  const member = {
    ...visitor,
    displayName: "Marcela",
    verification: "VERIFIED",
    communityAccess: true,
  }
  const signedIn = (account: object, replies: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    ...replies,
  })
  const calls = (mock: ReturnType<typeof open>, method: string, url: string) =>
    mock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => (init?.body ? JSON.parse(init.body as string) : null))
  const board = "/api/v1/community/services"
  const desk = "/api/v1/admin/services"
  const clearances = "/api/v1/admin/clearances"
  const link = "https://chat.whatsapp.com/ABCDEF123456"
  const described = {
    ministry: "Alabanza",
    title: "Coro",
    tasks: "Acompañar los ensayos",
    needs: null,
    schedule: "Sábados",
    place: "Sede",
    capacity: 3,
    until: "2027-02-01",
    chat: null,
    risk: "NONE",
    endedWhy: null,
  }
  const service = {
    ...described,
    id: "s1",
    leaders: ["Lucía"],
    spots: 2,
    receives: true,
    ended: null,
    status: null,
    leading: false,
    cleared: true,
  }
  const organized = {
    ...described,
    id: "s1",
    ministryId: "m1",
    status: "OPEN",
    assigned: 1,
    waiting: 1,
    version: 4,
  }

  it("lets someone offer themselves and shows WhatsApp only to who serves", async () => {
    const fetchMock = open(
      "/voluntariado",
      signedIn(member, {
        [`GET ${board}`]: [
          200,
          {
            services: [
              { ...service, risk: "MINORS", cleared: false },
              { ...service, id: "s2", title: "Lleno", spots: 0 },
              {
                ...service,
                id: "s3",
                title: "Café",
                status: "ASSIGNED",
                chat: link,
              },
            ],
            cleared: [
              { risk: "MONEY", until: "2027-06-01", basis: "Entrevista hecha" },
            ],
            need: null,
          },
        ],
        [`POST ${board}/s1/candidacy`]: [204, null],
        [`DELETE ${board}/s3/candidacy`]: [204, null],
      })
    )
    expect(await screen.findByText("Estás sirviendo aquí")).toBeVisible()
    expect(screen.getAllByRole("link", { name: /WhatsApp/ })).toHaveLength(1)
    expect(screen.getByText("Entrevista hecha")).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Ofrecerme para Lleno" })
    ).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Ofrecerme para Coro" })
    )
    expect(screen.getByText(/un pastor hablará primero contigo/)).toBeVisible()
    await userEvent.type(
      screen.getByLabelText("Mensaje para quien lidera (opcional)"),
      "Canto"
    )
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${board}/s1/candidacy`)).toEqual([
        { message: "Canto" },
      ])
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Dejar de servir aquí" })
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Sí, dejar de servir" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "DELETE", `${board}/s3/candidacy`)).toHaveLength(
        1
      )
    )
  })

  it("says what is missing before offering oneself", async () => {
    open(
      "/voluntariado",
      signedIn(member, {
        [`GET ${board}`]: [
          200,
          { services: [service], cleared: [], need: "ADULT" },
        ],
      })
    )
    expect(
      await screen.findByRole("link", { name: "Ir a Tus datos" })
    ).toBeVisible()
    expect(screen.queryByRole("button", { name: /Ofrecerme/ })).toBeNull()
  })

  it("lets a ministry leader ask for people, change and cancel", async () => {
    const leader = {
      ...member,
      roles: ["MINISTRY_LEADER"],
      organizesService: true,
    }
    const fetchMock = open(
      "/administracion/voluntariado",
      signedIn(leader, {
        [`GET ${desk}`]: [
          200,
          {
            ministries: [{ id: "m1", name: "Alabanza" }],
            services: [organized],
          },
        ],
        [`POST ${desk}`]: [201, { id: "s9" }],
        [`POST ${desk}/s1/cancellation`]: [204, null],
      })
    )
    expect(
      await screen.findByText("1 persona espera tu respuesta")
    ).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Pedir voluntarios" })
    )
    await userEvent.selectOptions(
      screen.getByLabelText("¿Es una tarea delicada?"),
      "MONEY"
    )
    await userEvent.type(screen.getByLabelText("Título"), "Ofrendas")
    await userEvent.type(screen.getByLabelText("Cupos"), "2")
    await userEvent.click(screen.getByRole("button", { name: "Publicar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "POST", desk)).toMatchObject([
        { ministryId: "m1", risk: "MONEY", title: "Ofrendas", capacity: 2 },
      ])
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Cancelar el servicio" })
    )
    await userEvent.type(
      screen.getByLabelText("¿Por qué se cancela?"),
      "Se aplazó"
    )
    await userEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${desk}/s1/cancellation`)).toEqual([
        { version: 4, reason: "Se aplazó" },
      ])
    )
  })

  it("does not accept anyone for a delicate task without a clearance", async () => {
    const person = {
      accountId: "a1",
      name: "Beto",
      code: "0000BETO",
      status: "ASKED",
      message: "Puedo ir",
      cleared: false,
      since: "2026-12-28T15:00:00Z",
    }
    const fetchMock = open(
      "/administracion/voluntariado/s1",
      signedIn(pastor, {
        [`GET ${desk}`]: [
          200,
          { ministries: [], services: [{ ...organized, risk: "MINORS" }] },
        ],
        [`GET ${desk}/s1/people`]: [
          200,
          [person, { ...person, accountId: "a2", name: "Ana", cleared: true }],
        ],
        [`POST ${desk}/s1/people/a2/answer`]: [204, null],
      })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Aceptar a Ana" })
    )
    expect(screen.queryByRole("button", { name: "Aceptar a Beto" })).toBeNull()
    expect(screen.getByText(/Falta que un pastor autorice/)).toBeVisible()
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${desk}/s1/people/a2/answer`)).toEqual([
        { accepted: true },
      ])
    )
  })

  it("lets a pastor clear someone, never themselves", async () => {
    const waiting = {
      name: "Beto",
      code: "0000BETO",
      risk: "MINORS",
      service: "Niños",
      ministry: "Alabanza",
      own: false,
    }
    const fetchMock = open(
      "/administracion/autorizaciones",
      signedIn(pastor, {
        [`GET ${clearances}`]: [
          200,
          {
            waiting: [
              waiting,
              { ...waiting, name: "Esteban", code: "0000ESTE", own: true },
            ],
            cleared: [
              {
                accountId: "a3",
                name: "Gloria",
                code: "0000GLOR",
                risk: "MONEY",
                basis: "Entrevista",
                until: "2026-01-01",
                by: "Esteban",
                current: false,
              },
            ],
          },
        ],
        [`POST ${clearances}`]: [204, null],
        [`DELETE ${clearances}/a3/MONEY`]: [204, null],
      })
    )
    expect(
      await screen.findByText("A ti te debe autorizar otro pastor.")
    ).toBeVisible()
    expect(screen.getByText(/Venció el/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Autorizar a Beto" })
    )
    await userEvent.type(
      screen.getByLabelText("Qué revisaste"),
      "Entrevista y referencias"
    )
    await userEvent.type(
      screen.getByLabelText("Último día de la autorización"),
      "2027-12-01"
    )
    await userEvent.click(screen.getByRole("button", { name: "Autorizar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "POST", clearances)).toEqual([
        {
          code: "0000BETO",
          risk: "MINORS",
          basis: "Entrevista y referencias",
          until: "2027-12-01",
        },
      ])
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Quitar la autorización" })
    )
    await userEvent.click(screen.getByRole("button", { name: "Sí, quitarla" }))
    await waitFor(() =>
      expect(calls(fetchMock, "DELETE", `${clearances}/a3/MONEY`)).toHaveLength(
        1
      )
    )
  })
})

describe("people who are new", () => {
  const own = "/api/v1/me/company"
  const admin = "/api/v1/admin/newcomers"
  const signedIn = (account: object, replies: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    ...replies,
  })
  const calls = (mock: ReturnType<typeof open>, method: string, url: string) =>
    mock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => (init?.body ? JSON.parse(init.body as string) : null))
  const consent = (status: string): Record<string, Reply> => ({
    "GET /api/v1/me/data": [
      200,
      { personal: { phone: "+573001234567" }, official: null },
    ],
    "GET /api/v1/me/privacy": [
      200,
      {
        policyVersion: 10,
        choices: [{ purpose: "PERSONAL_DATA", status, changedAt: null }],
      },
    ],
  })
  const waiting = {
    id: "n1",
    name: "Beto",
    guest: false,
    channel: "WHATSAPP",
    phone: null,
    interests: ["KNOW"],
    mine: false,
    waiting: true,
    companion: null,
    message: null,
    nextStep: null,
    createdAt: "2026-12-27T15:00:00Z",
    contactedAt: null,
    version: 1,
  }

  it("lets a visitor without a verified account ask for company", async () => {
    const fetchMock = open(
      "/acompanamiento",
      signedIn(
        { ...visitor, displayName: "Beto" },
        {
          ...consent("GIVEN"),
          [`GET ${own}`]: [200, { company: null }],
          [`PUT ${own}`]: [204, null],
        }
      )
    )
    const channel = await screen.findByLabelText(
      "¿Cómo prefieres que te contactemos?"
    )
    expect(screen.queryByLabelText("Teléfono")).toBeNull()
    await userEvent.selectOptions(channel, "WHATSAPP")
    expect(screen.getByLabelText("Teléfono")).toHaveValue("+573001234567")
    await userEvent.click(screen.getByLabelText("Conocer la iglesia"))
    await userEvent.click(screen.getByLabelText("Soy mayor de edad"))
    await userEvent.click(
      screen.getByRole("button", { name: "Pedir que me acompañen" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", own)).toEqual([
        {
          channel: "WHATSAPP",
          phone: "+573001234567",
          interests: ["KNOW"],
          message: "",
          adult: true,
        },
      ])
    )
  })

  it("asks for the permission first and lets them leave", async () => {
    open(
      "/acompanamiento",
      signedIn(visitor, {
        ...consent("NOT_ASKED"),
        [`GET ${own}`]: [200, { company: null }],
      })
    )
    expect(
      await screen.findByText("Para contactarte, primero danos permiso.")
    ).toBeVisible()
    cleanup()
    const fetchMock = open(
      "/acompanamiento",
      signedIn(visitor, {
        ...consent("GIVEN"),
        [`GET ${own}`]: [
          200,
          {
            company: {
              ...waiting,
              waiting: false,
              companion: "Luz",
              nextStep: "El domingo a las 9:45",
            },
          },
        ],
        [`DELETE ${own}`]: [204, null],
      })
    )
    expect(await screen.findByText("Te acompaña Luz")).toBeVisible()
    expect(screen.getByText(/El domingo a las 9:45/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Ya no lo necesito" })
    )
    await userEvent.click(screen.getByRole("button", { name: "Sí, borrarla" }))
    await waitFor(() => expect(calls(fetchMock, "DELETE", own)).toHaveLength(1))
  })

  it("lets the team take, contact and register people", async () => {
    const fetchMock = open(
      "/administracion/nuevos",
      signedIn(
        { ...visitor, displayName: "Luz", welcomesPeople: true },
        {
          [`GET ${admin}`]: [
            200,
            {
              team: [],
              cases: [
                waiting,
                {
                  ...waiting,
                  id: "n2",
                  name: "Eva",
                  guest: true,
                  mine: true,
                  waiting: false,
                  phone: "+573007654321",
                  version: 2,
                },
              ],
            },
          ],
          [`PUT ${admin}/n1/companion`]: [204, null],
          [`POST ${admin}/n2/contact`]: [204, null],
          [`POST ${admin}`]: [
            422,
            { code: "PERMISSION_NEEDED", message: "Confirma su permiso." },
          ],
        }
      )
    )
    expect(
      await screen.findByRole("link", { name: "Abrir WhatsApp" })
    ).toHaveAttribute("href", "https://wa.me/573007654321")
    expect(screen.queryByText("Las acompaña alguien más")).toBeNull()
    expect(
      screen.queryByRole("button", { name: /Elegir quién acompaña/ })
    ).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Yo acompaño a Beto" })
    )
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", `${admin}/n1/companion`)).toEqual([
        { accountId: null, version: 1 },
      ])
    )
    await userEvent.click(screen.getByRole("button", { name: "Ya hablamos" }))
    await userEvent.type(
      screen.getByLabelText("Próximo paso (opcional)"),
      "Llamarle"
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "POST", `${admin}/n2/contact`)).toEqual([
        { nextStep: "Llamarle", version: 2 },
      ])
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Registrar a un visitante" })
    )
    await userEvent.type(screen.getByLabelText("Nombre"), "Iván")
    await userEvent.click(screen.getByRole("button", { name: "Registrar" }))
    expect(await screen.findByText("Confirma su permiso.")).toBeVisible()
  })

  it("lets a pastor choose who accompanies", async () => {
    const fetchMock = open(
      "/administracion/nuevos",
      signedIn(pastor, {
        [`GET ${admin}`]: [
          200,
          {
            team: [{ id: "a7", name: "Luz" }],
            cases: [{ ...waiting, waiting: false, companion: "Leo" }],
          },
        ],
        [`PUT ${admin}/n1/companion`]: [204, null],
      })
    )
    expect(await screen.findByText("Acompaña Leo")).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Elegir quién acompaña a Beto" })
    )
    await userEvent.selectOptions(
      screen.getByLabelText("Quién acompaña"),
      "Luz"
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(calls(fetchMock, "PUT", `${admin}/n1/companion`)).toEqual([
        { accountId: "a7", version: 1 },
      ])
    )
  })
})

describe("shared transport", () => {
  const member = {
    ...visitor,
    displayName: "Marcela",
    verification: "VERIFIED",
    communityAccess: true,
  }
  const board = "/api/v1/community/trips"
  const link = "https://chat.whatsapp.com/ABCDEF123456"
  const trip = {
    id: "t1",
    driver: "Andrés",
    event: "Culto",
    eventStartsAt: "2099-01-04T15:00:00Z",
    sector: "Meléndez",
    leavesAt: "2099-01-04T14:00:00Z",
    seats: 3,
    spots: 2,
    note: null,
    receives: true,
    ended: null,
    endedWhy: null,
    status: null,
    places: null,
    own: false,
    waiting: 0,
    inside: null,
    version: 4,
  }
  const inside = {
    meeting: "Portería de Unicentro",
    car: "Renault gris",
    phone: "+573001234567",
    chat: link,
  }
  const signed = (
    trips: object[],
    more: Record<string, Reply> = {},
    extra = {}
  ) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, member] as Reply,
    [`GET ${board}`]: [
      200,
      { trips, events: [], driving: false, need: null, ...extra },
    ] as Reply,
    ...more,
  })
  const sent = (
    fetchMock: ReturnType<typeof open>,
    method: string,
    url: string
  ) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => (init?.body ? JSON.parse(String(init.body)) : null))

  it("lets someone ask for a place and shows where they meet only once confirmed", async () => {
    const fetchMock = open(
      "/transporte",
      signed(
        [
          trip,
          { ...trip, id: "t2", sector: "Lleno", spots: 0 },
          {
            ...trip,
            id: "t3",
            sector: "Ciudad Jardín",
            status: "CONFIRMED",
            places: 2,
            inside,
          },
        ],
        {
          [`POST ${board}/t1/seat`]: [204, null],
          [`DELETE ${board}/t3/seat`]: [204, null],
        }
      )
    )
    expect(
      await screen.findByText("Vas en este viaje, con 2 cupos")
    ).toBeVisible()
    expect(screen.getAllByText("Punto de encuentro")).toHaveLength(1)
    expect(
      screen.getByRole("link", { name: "Cómo llegar a Portería de Unicentro" })
    ).toHaveAttribute(
      "href",
      expect.stringContaining("query=Porter%C3%ADa%20de%20Unicentro")
    )
    expect(
      screen.queryByRole("button", { name: "Pedir cupo desde Lleno" })
    ).toBeNull()
    expect(screen.getByText(/un pastor debe autorizarte/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Pedir cupo desde Meléndez" })
    )
    await userEvent.selectOptions(
      screen.getByLabelText("Cupos que necesitas"),
      "2"
    )
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }))
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${board}/t1/seat`)).toEqual([
        { places: 2, phone: "", message: "" },
      ])
    )
    await userEvent.click(screen.getByRole("button", { name: "Ya no voy" }))
    await userEvent.click(screen.getByRole("button", { name: "Sí, ya no voy" }))
    await waitFor(() =>
      expect(sent(fetchMock, "DELETE", `${board}/t3/seat`)).toHaveLength(1)
    )
  })

  it("says what is missing before travelling", async () => {
    open("/transporte", signed([trip], {}, { need: "CONSENT" }))
    expect(
      await screen.findByRole("link", { name: "Ir a Privacidad" })
    ).toBeVisible()
    expect(screen.queryByRole("button", { name: /Pedir cupo/ })).toBeNull()
  })

  it("lets a driver offer the car, change it and end the trip", async () => {
    const fetchMock = open(
      "/transporte",
      signed(
        [{ ...trip, own: true, waiting: 1, inside }],
        {
          [`POST ${board}`]: [201, { id: "t9" }],
          [`PUT ${board}/t1`]: [204, null],
          [`POST ${board}/t1/closure`]: [204, null],
        },
        {
          driving: true,
          events: [
            {
              id: "e1",
              title: "Vigilia",
              startsAt: "2099-02-01T00:30:00Z",
              endsAt: "2099-02-01T03:00:00Z",
            },
          ],
        }
      )
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Ofrecer mi carro" })
    )
    await userEvent.selectOptions(screen.getByLabelText("Encuentro"), "e1")
    // The day of the event in the time of the church, not in that of the server.
    expect(screen.getByLabelText("Día de salida")).toHaveValue("2099-01-31")
    fireEvent.change(screen.getByLabelText("Hora de salida"), {
      target: { value: "18:30" },
    })
    await userEvent.type(screen.getByLabelText("Cupos"), "3")
    await userEvent.click(screen.getByRole("button", { name: "Publicar" }))
    await waitFor(() =>
      expect(sent(fetchMock, "POST", board)).toMatchObject([
        { eventId: "e1", leavesAt: "2099-01-31T18:30", seats: 3 },
      ])
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Cambiar" })
    )
    expect(screen.getByLabelText("Hora de salida")).toHaveValue("09:00")
    await userEvent.click(
      screen.getByRole("button", { name: "Guardar cambios" })
    )
    await waitFor(() =>
      expect(sent(fetchMock, "PUT", `${board}/t1`)).toMatchObject([
        { leavesAt: "2099-01-04T09:00", meeting: inside.meeting, version: 4 },
      ])
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "El viaje terminó" })
    )
    await userEvent.click(screen.getByRole("button", { name: "Sí, terminó" }))
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${board}/t1/closure`)).toEqual([
        { version: 4 },
      ])
    )
  })

  it("lets a driver confirm who goes", async () => {
    const person = {
      accountId: "p1",
      name: "Camilo",
      code: "AB12",
      places: 1,
      status: "ASKED",
      message: "Llevo una maleta",
      phone: null,
    }
    const fetchMock = open(
      "/transporte/t1",
      signed([{ ...trip, own: true, waiting: 1, inside }], {
        [`GET ${board}/t1/people`]: [
          200,
          [
            person,
            {
              ...person,
              accountId: "p2",
              name: "Rebeca",
              status: "CONFIRMED",
              phone: "+573110000000",
            },
          ],
        ],
        [`POST ${board}/t1/people/p1/answer`]: [204, null],
        [`DELETE ${board}/t1/people/p2`]: [204, null],
      })
    )
    await userEvent.click(
      await screen.findByRole("button", { name: "Confirmar a Camilo" })
    )
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${board}/t1/people/p1/answer`)).toEqual([
        { accepted: true },
      ])
    )
    expect(screen.getByRole("link", { name: "+573110000000" })).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Quitar del viaje" })
    )
    await userEvent.click(screen.getByRole("button", { name: "Sí, quitar" }))
    await waitFor(() =>
      expect(sent(fetchMock, "DELETE", `${board}/t1/people/p2`)).toHaveLength(1)
    )
  })
})

describe("coverage by area", () => {
  const signedIn = (
    account: object,
    replies: Record<string, Reply>
  ): Record<string, Reply> => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account],
    ...replies,
  })
  const areas = {
    source: "Alcaldía",
    areas: [
      { code: "0301", name: "San Antonio", kind: "BARRIO", comuna: "03" },
      { code: "0302", name: "San Cayetano", kind: "BARRIO", comuna: "03" },
      { code: "1901", name: "Meléndez", kind: "BARRIO", comuna: "19" },
    ],
  }
  const summary = {
    at: "2026-12-29T15:00:00Z",
    source: "Alcaldía",
    needed: 15,
    wholeCity: true,
    sectors: [],
    ownAreas: null,
    interested: null,
    areas: [
      {
        code: "0301",
        name: "San Antonio",
        comuna: "03",
        interested: 16,
        groups: 1,
        free: 2,
        near: 1,
        state: "NEEDS_GROUP",
      },
      {
        code: "1901",
        name: "Meléndez",
        comuna: "19",
        interested: null,
        groups: 0,
        free: 0,
        near: 0,
        state: "FEW",
      },
    ],
    unknown: 0,
    outside: null,
    unplaced: ["Casa azul"],
  }
  const url = "/api/v1/admin/territorial-summary"

  it("shows where a group is missing, and never a small number", async () => {
    open(
      "/administracion/cobertura",
      signedIn(pastor, { [`GET ${url}`]: [200, summary] })
    )
    expect(
      await screen.findByRole("heading", { name: "Falta un grupo" })
    ).toBeVisible()
    expect(screen.getByText("16 esperan")).toBeVisible()
    expect(
      screen.getByText(/1 grupo con 2 cupos. 1 cupo en barrios vecinos/)
    ).toBeVisible()
    expect(screen.getByText("Menos de 5 esperan")).toBeVisible()
    expect(screen.getByText(/ni el total/)).toBeVisible()
    expect(screen.getByText("Oculta")).toBeVisible()
    expect(screen.getByText(/Casa azul/)).toBeVisible()
  })

  it("counts the community by comuna without small numbers", async () => {
    const admin = {
      ...visitor,
      roles: ["CHURCH_ADMIN"],
      communityAccess: true,
      seesDistribution: true,
    }
    open(
      "/administracion/comunas",
      signedIn(admin, {
        "GET /api/v1/admin/community-by-comuna": [
          200,
          {
            at: "2026-12-30T15:00:00Z",
            source: "Alcaldía de Cali.",
            minimum: 5,
            total: null,
            comunas: [
              { code: "17", people: 12, groups: 2, free: 1 },
              { code: "03", people: null, groups: 0, free: 0 },
              { code: null, people: 0, groups: 1, free: 0 },
            ],
            outside: null,
          },
        ],
      })
    )
    expect(await screen.findByText("Comuna 17")).toBeVisible()
    expect(screen.getByText("12 personas")).toBeVisible()
    expect(screen.getByText("2 grupos con 1 cupo.")).toBeVisible()
    expect(screen.getByText("Comuna 3")).toBeVisible()
    expect(screen.getByText("Menos de 5 personas")).toBeVisible()
    expect(screen.getByText("Zona rural")).toBeVisible()
    expect(screen.getByText("1 grupo, sin cupos libres.")).toBeVisible()
    expect(screen.getByText(/ni el total/)).toBeVisible()
    expect(screen.getByText(/Fuera de Cali/)).toHaveTextContent(
      "Fuera de Cali: menos de 5 personas."
    )
  })

  it("keeps the comunas from who does not run the church", async () => {
    const fetchMock = open("/administracion/comunas", signedIn(pastor, {}))
    expect(
      await screen.findByText(/Tu cuenta no ve estas cifras/)
    ).toBeVisible()
    expect(
      fetchMock.mock.calls.some(([asked]) => asked.includes("comuna"))
    ).toBe(false)
  })

  it("tells a coordinator that their sector has no areas yet", async () => {
    open(
      "/administracion/cobertura",
      signedIn(
        { ...visitor, communityAccess: true, seesCoverage: true },
        {
          [`GET ${url}`]: [
            200,
            {
              ...summary,
              wholeCity: false,
              sectors: ["Sur"],
              ownAreas: 0,
              interested: 0,
              areas: [],
              unknown: null,
              unplaced: null,
            },
          ],
        }
      )
    )
    expect(await screen.findByText(/todavía no tiene barrios/)).toBeVisible()
    expect(screen.queryByText(/Sin contar en ningún/)).toBeNull()
    expect(
      screen.queryByRole("link", { name: "Barrios de cada sector" })
    ).toBeNull()
  })

  it("chooses the areas of a sector by comuna", async () => {
    const fetchMock = open(
      "/administracion/cobertura/sectores",
      signedIn(pastor, {
        "GET /api/v1/areas": [200, areas],
        "GET /api/v1/admin/sectors": [
          200,
          [{ id: "s1", name: "Oeste", areas: ["1901"] }],
        ],
        "PUT /api/v1/admin/sectors/s1/areas": [204, null],
      })
    )
    const choose = await screen.findByRole("button", {
      name: "Elegir los barrios de Oeste",
    })
    await waitFor(() => expect(choose).toBeEnabled())
    await userEvent.click(choose)
    expect(screen.getByRole("checkbox", { name: "Meléndez" })).toBeChecked()
    await userEvent.type(screen.getByRole("searchbox"), "comuna 3")
    await userEvent.click(
      screen.getByRole("button", { name: "Elegir todos estos" })
    )
    await userEvent.clear(screen.getByRole("searchbox"))
    await userEvent.click(screen.getByRole("checkbox", { name: "Meléndez" }))
    expect(screen.getByText("2 barrios en este sector")).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/v1/admin/sectors/s1/areas",
        expect.objectContaining({
          body: JSON.stringify({ areas: ["0301", "0302"] }),
        })
      )
    )
  })

  it("asks for a group near home and says where the person is counted", async () => {
    const interest = "/api/v1/me/group-interest"
    const asked = "2026-12-29T15:00:00Z"
    const noNeeds = { near: false, stepFree: false }
    const replies = signedIn(
      { ...pastor, communityAccess: true },
      {
        "GET /api/v1/community/groups": [200, { groups: [], need: null }],
        [`GET ${interest}`]: [200, { since: null, ...noNeeds }],
        [`PUT ${interest}`]: [200, { since: asked, ...noNeeds }],
        "GET /api/v1/me/area": [200, { known: "NO", name: null }],
      }
    )
    const fetchMock = open("/grupos", replies)
    const ask = await screen.findByRole("button", {
      name: "Quiero un grupo cerca de mi casa",
    })
    replies[`GET ${interest}`] = [200, { since: asked, ...noNeeds }]
    await userEvent.click(ask)
    expect(
      await screen.findByRole("button", { name: "Ya no lo necesito" })
    ).toBeVisible()
    expect(fetchMock).toHaveBeenCalledWith(
      interest,
      expect.objectContaining({ method: "PUT" })
    )
    expect(await screen.findByText(/No sabemos en qué barrio/)).toBeVisible()
    expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull()
    await userEvent.click(screen.getByLabelText(/sin escaleras/))
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(fetchMock).toHaveBeenCalledWith(
      interest,
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ near: false, stepFree: true }),
      })
    )
  })
})

describe("planning groups", () => {
  const signedIn = (
    account: object,
    replies: Record<string, Reply>
  ): Record<string, Reply> => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    ...replies,
  })
  const plans = "/api/v1/admin/group-plans"
  const calls = "/api/v1/admin/home-calls"
  const home = {
    offerId: "o1",
    host: "Marcela",
    area: "San Antonio",
    people: 8,
    room: 10,
    average: 400,
    within: 1000,
    askFirst: false,
    why: ["Pueden llegar 8 personas.", "No recibe otro grupo."],
  }
  const found = {
    decides: true,
    minimum: 5,
    waiting: 20,
    unplaced: null,
    offered: 6,
    fit: 3,
    others: [],
    options: [
      {
        title: "Menos camino para la gente",
        seated: 14,
        pending: null,
        average: 400,
        homes: [home],
        groups: [{ id: "g1", name: "Grupo Norte", people: null }],
      },
      {
        title: "Con menos casas",
        seated: 14,
        pending: 0,
        average: 700,
        homes: [{ ...home, offerId: "o2", host: "Andrés" }],
        groups: [],
      },
    ],
    zones: [],
    scattered: 0,
  }

  it("suggests, and a pastor asks for the home before anything", async () => {
    const fetchMock = open(
      "/administracion/planificar",
      signedIn(pastor, {
        [`GET ${calls}`]: [200, []],
        [`POST ${plans}`]: [200, found],
        [`POST ${plans}/homes/o2`]: [204, null],
        [`POST ${plans}/groups/g1/notice`]: [200, { people: 6 }],
      })
    )
    await userEvent.click(
      await screen.findByRole("radio", { name: /Repartir a quienes esperan/ })
    )
    await userEvent.selectOptions(
      screen.getByLabelText("¿Cada cuánto?"),
      "Una vez al mes"
    )
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }))
    expect(await screen.findByText("Casa de Marcela")).toBeVisible()
    expect(screen.getByText(/esperando menos de 5/)).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: /Avisar a/ }))
    expect(await screen.findByText(/Les avisamos/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Con menos casas" })
    )
    expect(screen.queryByText("Casa de Marcela")).toBeNull()
    await userEvent.click(
      screen.getByRole("button", { name: "Preparar este grupo" })
    )
    expect(screen.getByLabelText("Nombre del grupo")).toHaveValue(
      "Grupo San Antonio"
    )
    await userEvent.type(screen.getByLabelText(/Código de quien/), "0000AAAA")
    await userEvent.click(
      screen.getByRole("button", { name: "Preguntar por la casa" })
    )
    expect(await screen.findByText(/Le preguntamos a quien/)).toBeVisible()
    const sent = fetchMock.mock.calls.find(
      ([url]) => url === `${plans}/homes/o2`
    )
    expect(JSON.parse(String(sent?.[1]?.body))).toEqual({
      day: "FRIDAY",
      time: "19:00",
      rhythm: "ONCE_A_MONTH",
      name: "Grupo San Antonio",
      leaderCode: "0000AAAA",
    })
  })

  it("shows where homes are missing and invites everyone", async () => {
    const fetchMock = open(
      "/administracion/planificar",
      signedIn(pastor, {
        [`GET ${calls}`]: [
          200,
          [{ id: "c1", area: "El Peñón", lastDay: "2027-01-29" }],
        ],
        [`POST ${plans}`]: [
          200,
          {
            ...found,
            options: [],
            zones: [{ area: "Bochalema", people: 18, homes: 3, close: 1 }],
            scattered: null,
          },
        ],
        [`POST ${calls}`]: [204, null],
        [`DELETE ${calls}/c1`]: [204, null],
      })
    )
    await userEvent.click(
      await screen.findByRole("radio", { name: /Ver dónde faltan casas/ })
    )
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }))
    expect(await screen.findByText(/falta 3 casas más/)).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Invitar a ofrecer casas" })
    )
    expect(fetchMock).toHaveBeenCalledWith(
      calls,
      expect.objectContaining({ body: JSON.stringify({ area: "Bochalema" }) })
    )
    await userEvent.click(screen.getByRole("button", { name: "Quitar" }))
    await userEvent.click(
      await screen.findByRole("button", { name: "Sí, quitarla" })
    )
    expect(fetchMock).toHaveBeenCalledWith(
      `${calls}/c1`,
      expect.objectContaining({ method: "DELETE" })
    )
  })

  it("lets who runs the platform adjust it, and prepares nothing", async () => {
    const settings = {
      reach: 3000,
      nearReach: 1000,
      least: 5,
      ideal: 8,
      most: 12,
      rest: 1,
      version: 4,
    }
    const fetchMock = open(
      "/administracion/planificar",
      signedIn(
        { ...pastor, roles: ["SUPER_ADMIN"] },
        {
          [`GET ${calls}`]: [200, []],
          [`GET ${plans}/settings`]: [200, settings],
          [`PUT ${plans}/settings`]: [204, null],
          [`POST ${plans}`]: [200, { ...found, decides: false }],
        }
      )
    )
    await userEvent.click(await screen.findByText("Ajustes"))
    const reach = screen.getByLabelText(/Distancia máxima/)
    await userEvent.clear(reach)
    await userEvent.type(reach, "4000")
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(fetchMock).toHaveBeenCalledWith(
      `${plans}/settings`,
      expect.objectContaining({
        body: JSON.stringify({ ...settings, reach: 4000 }),
      })
    )
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }))
    expect(await screen.findByText("Casa de Marcela")).toBeVisible()
    expect(screen.queryByRole("button", { name: /Preparar/ })).toBeNull()
  })

  it("says each number apart and offers a day that works", async () => {
    const fetchMock = open(
      "/administracion/planificar",
      signedIn(pastor, {
        [`GET ${calls}`]: [200, []],
        [`POST ${plans}`]: [
          200,
          {
            ...found,
            waiting: 55,
            offered: 7,
            fit: 0,
            options: [],
            others: [{ day: "TUESDAY", rhythm: "ONCE_A_MONTH", homes: 3 }],
          },
        ],
      })
    )
    await userEvent.click(await screen.findByRole("button", { name: "Buscar" }))
    expect(await screen.findByText("personas esperan un grupo")).toBeVisible()
    expect(screen.getByText("55")).toBeVisible()
    await userEvent.click(
      screen.getByRole("button", { name: "Martes, una vez al mes: 3 casas" })
    )
    expect(screen.getByLabelText("Día")).toHaveValue("TUESDAY")
    const sent = fetchMock.mock.calls.filter(([url]) => url === plans)
    expect(JSON.parse(String(sent[1][1]?.body))).toEqual({
      goal: "NEW_GROUP",
      day: "TUESDAY",
      time: "19:00",
      rhythm: "ONCE_A_MONTH",
    })
  })

  it("asks the whole community, without insisting to anyone", async () => {
    open(
      "/grupos",
      signedIn(
        { ...pastor, communityAccess: true },
        {
          "GET /api/v1/community/groups": [200, { groups: [], need: null }],
          "GET /api/v1/community/home-calls": [200, ["Bochalema", "El Peñón"]],
        }
      )
    )
    expect(await screen.findByText(/Bochalema o El Peñón/)).toBeVisible()
  })
})

describe("homes for meetings", () => {
  const signedIn = (
    account: object,
    replies: Record<string, Reply>
  ): Record<string, Reply> => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    ...replies,
  })
  const mine = "/api/v1/me/home-offer"
  const desk = "/api/v1/admin/home-offers"
  const neighbor = { ...pastor, communityAccess: true }
  const offer = {
    availability: "ASK_FIRST",
    capacity: 12,
    days: ["TUESDAY", "FRIDAY"],
    from: "18:00",
    until: "21:00",
    frequency: "ONCE_A_MONTH",
    restWeek: false,
    children: true,
    parking: false,
    access: "STAIRS",
    firstDay: null,
    lastDay: null,
    status: "WAITING",
    paused: false,
    note: null,
    createdAt: "2026-12-30T15:00:00Z",
    version: 1,
  }

  it("takes no for an answer without keeping it", async () => {
    const fetchMock = open(
      "/grupos/mi-casa",
      signedIn(neighbor, {
        [`GET ${mine}`]: [200, { need: null, area: null, offer: null }],
      })
    )
    await userEvent.selectOptions(
      await screen.findByLabelText("¿Quieres ofrecer tu casa?"),
      "Por ahora no"
    )
    expect(screen.getByText(/No guardamos nada/)).toBeVisible()
    expect(screen.queryByRole("button", { name: "Ofrecer mi casa" })).toBeNull()
    expect(fetchMock).not.toHaveBeenCalledWith(
      mine,
      expect.objectContaining({ method: "PUT" })
    )
  })

  it("offers a home only when the other adults agree", async () => {
    const replies = signedIn(neighbor, {
      [`GET ${mine}`]: [200, { need: null, area: "San Antonio", offer: null }],
      [`PUT ${mine}`]: [200, { need: null, area: "San Antonio", offer }],
    })
    const fetchMock = open("/grupos/mi-casa", replies)
    await userEvent.selectOptions(
      await screen.findByLabelText("¿Quieres ofrecer tu casa?"),
      "Primero hablen conmigo"
    )
    await userEvent.click(screen.getByLabelText("Viernes"))
    await userEvent.click(screen.getByLabelText("Martes"))
    await userEvent.type(screen.getByLabelText("Desde las"), "18:00")
    await userEvent.type(screen.getByLabelText("Hasta las"), "21:00")
    await userEvent.selectOptions(
      screen.getByLabelText("¿Cómo se entra a tu casa?"),
      "Hay escaleras"
    )
    const send = screen.getByRole("button", { name: "Ofrecer mi casa" })
    await userEvent.click(send)
    expect(screen.getByRole("alert")).toHaveTextContent(/demás adultos/)
    await userEvent.click(screen.getByLabelText(/demás adultos de mi casa/))
    replies[`GET ${mine}`] = [200, { need: null, area: "San Antonio", offer }]
    await userEvent.click(send)
    expect(await screen.findByText(/pastor la está revisando/)).toBeVisible()
    expect(screen.getByText(/tu barrio: San Antonio/)).toBeVisible()
    const sent = fetchMock.mock.calls.find(
      ([url, init]) => url === mine && init?.method === "PUT"
    )
    expect(JSON.parse(String(sent?.[1]?.body))).toMatchObject({
      days: ["TUESDAY", "FRIDAY"],
      othersAgree: true,
      version: null,
    })
  })

  it("lets who offers it pause it and take it back", async () => {
    const fetchMock = open(
      "/grupos/mi-casa",
      signedIn(neighbor, {
        [`GET ${mine}`]: [
          200,
          {
            need: null,
            area: null,
            offer: { ...offer, status: "RETURNED", note: "Hablemos primero" },
          },
        ],
        [`POST ${mine}/pause`]: [200, { need: null, area: null, offer }],
        [`DELETE ${mine}`]: [204, null],
      })
    )
    expect(await screen.findByText(/Hablemos primero/)).toBeVisible()
    await userEvent.click(screen.getByRole("button", { name: "Pausar" }))
    expect(fetchMock).toHaveBeenCalledWith(
      `${mine}/pause`,
      expect.objectContaining({ body: JSON.stringify({ version: 1 }) })
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Retirar mi casa" })
    )
    await userEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Retirar mi casa",
      })
    )
    expect(fetchMock).toHaveBeenCalledWith(
      mine,
      expect.objectContaining({ method: "DELETE" })
    )
  })

  it("lets a pastor decide, and only shows them to who runs the platform", async () => {
    const homes = [
      { id: "h1", host: "Marcela", area: "San Antonio", own: false, offer },
      { id: "h2", host: "Esteban", area: null, own: true, offer },
    ]
    const fetchMock = open(
      "/administracion/casas",
      signedIn(pastor, {
        [`GET ${desk}`]: [200, { decides: true, offers: homes }],
        [`POST ${desk}/h1/approval`]: [204, null],
      })
    )
    expect(await screen.findByText(/revisar otro pastor/)).toBeVisible()
    expect(screen.getAllByText("Primero hablen con la persona")).toHaveLength(2)
    await userEvent.click(screen.getByRole("button", { name: "Aprobar" }))
    expect(fetchMock).toHaveBeenCalledWith(
      `${desk}/h1/approval`,
      expect.objectContaining({ method: "POST" })
    )
    cleanup()
    // Only the one that is not theirs waits for them.
    open(
      "/inicio",
      signedIn(pastor, {
        [`GET ${desk}`]: [200, { decides: true, offers: homes }],
      })
    )
    expect(
      await screen.findByRole("link", { name: /^Casas ofrecidas ?1$/ })
    ).toBeVisible()
    cleanup()
    open(
      "/administracion/casas",
      signedIn(
        { ...pastor, roles: ["SUPER_ADMIN"] },
        {
          [`GET ${desk}`]: [200, { decides: false, offers: homes }],
        }
      )
    )
    expect(await screen.findByText(/le corresponde a un pastor/)).toBeVisible()
    expect(screen.queryByRole("button", { name: "Aprobar" })).toBeNull()
  })
})

describe("help at home", () => {
  const own = "/api/v1/me/care"
  const going = "/api/v1/me/care-visits"
  const admin = "/api/v1/admin/care"
  const incidents = "/api/v1/admin/care-incidents"
  const as = (account: object, more: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    [`GET ${going}`]: [200, []] as Reply,
    ...more,
  })
  const sent = (
    fetchMock: ReturnType<typeof open>,
    method: string,
    url: string
  ) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => init?.body && JSON.parse(init.body as string))
  const visit = {
    id: "v1",
    day: "2099-01-04",
    at: "15:00:00",
    status: "PROPOSED",
    companions: ["Leo", "Luz"],
  }
  const asked = {
    id: "c1",
    help: ["COMPANY"],
    status: "ACTIVE",
    responsible: "Gloria",
    visit,
    people: [{ id: "a4", name: "Leo" }],
  }
  const press = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }))

  it("shows who comes before the person accepts", async () => {
    const fetchMock = open(
      "/perfil/acompanamiento",
      as(visitor, {
        [`GET ${own}`]: [200, { care: asked }],
        [`POST ${own}/visits/v1/answer`]: [204, null],
        "POST /api/v1/me/care-incidents": [204, null],
      })
    )
    expect(await screen.findByText("Van: Leo y Luz")).toBeVisible()
    expect(screen.getByText(/4 de enero de 2099, 3:00/)).toBeVisible()
    await press("Aceptar la visita")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${own}/visits/v1/answer`)).toEqual([
        { accepted: true },
      ])
    )
    await press("Contar que algo salió mal")
    await userEvent.selectOptions(
      screen.getByLabelText("¿De quién se trata?"),
      "Leo"
    )
    await userEvent.type(screen.getByLabelText("¿Qué pasó?"), "Pidió dinero")
    await press("Enviar")
    expect(await screen.findByText(/Gracias por contarlo/)).toBeVisible()
    expect(sent(fetchMock, "POST", "/api/v1/me/care-incidents")).toEqual([
      { caseId: "c1", aboutId: "a4", text: "Pidió dinero" },
    ])
  })

  it("asks for an address before the person asks for help", async () => {
    const data = { personal: { address: null }, official: null }
    const replies = {
      [`GET ${own}`]: [200, { care: null }] as Reply,
      [`PUT ${own}`]: [204, null] as Reply,
      "GET /api/v1/me/privacy": [
        200,
        {
          policyVersion: 1,
          choices: [{ purpose: "PERSONAL_DATA", status: "GIVEN" }],
        },
      ] as Reply,
    }
    open(
      "/perfil/acompanamiento",
      as(visitor, { ...replies, "GET /api/v1/me/data": [200, data] })
    )
    expect(
      await screen.findByRole("link", { name: "Escribir mi dirección" })
    ).toHaveAttribute("href", "/perfil/datos")
    cleanup()
    const fetchMock = open(
      "/perfil/acompanamiento",
      as(visitor, {
        ...replies,
        "GET /api/v1/me/data": [
          200,
          { ...data, personal: { address: "Calle inventada 1" } },
        ],
      })
    )
    await userEvent.click(
      await screen.findByLabelText("Compañía y conversación")
    )
    await press("Pedir acompañamiento")
    await waitFor(() =>
      expect(sent(fetchMock, "PUT", own)).toEqual([{ help: ["COMPANY"] }])
    )
  })

  it("opens the address only when who goes asks for it", async () => {
    const fetchMock = open(
      "/perfil/acompanamiento",
      as(visitor, {
        [`GET ${own}`]: [200, { care: null }],
        [`GET ${going}`]: [
          200,
          [
            {
              caseId: "c1",
              name: "Rosa",
              help: ["ERRANDS"],
              responsible: "Gloria",
              visit: { ...visit, day: "2020-01-04", status: "ACCEPTED" },
              showsAddress: true,
              people: [],
            },
          ],
        ],
        [`GET ${going}/v1/address`]: [
          200,
          { address: "Calle inventada 1", phone: null },
        ],
        [`POST ${going}/v1/end`]: [204, null],
      })
    )
    expect(await screen.findByText("Rosa")).toBeVisible()
    expect(screen.queryByText("Calle inventada 1")).toBeNull()
    await press("Ver la dirección")
    expect(await screen.findByText("Calle inventada 1")).toBeVisible()
    await press("Ya fuimos")
    await press("Sí, ya fuimos")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${going}/v1/end`)).toHaveLength(1)
    )
  })

  const managed = {
    id: "c1",
    name: "Rosa",
    help: ["COMPANY"],
    status: "ACTIVE",
    responsible: "Gloria",
    mine: true,
    usesApp: false,
    talkPending: false,
    visitsDone: 0,
    visit: null,
    createdAt: "2026-12-29T15:00:00Z",
    version: 2,
  }
  const desk = (cases: object[]): Reply => [
    200,
    {
      cases,
      team: [{ id: "a9", name: "Gloria" }],
      companions: [
        { id: "a4", name: "Leo" },
        { id: "a5", name: "Luz" },
      ],
    },
  ]
  const carer = { ...visitor, displayName: "Gloria", caresAtHome: true }

  it("needs two people for the first visit", async () => {
    const fetchMock = open(
      "/administracion/acompanamiento",
      as(carer, {
        [`GET ${admin}`]: desk([
          managed,
          {
            ...managed,
            id: "c2",
            name: "Julio",
            status: "WAITING",
            responsible: null,
            mine: false,
            version: 1,
          },
        ]),
        [`GET ${incidents}`]: [200, []],
        [`PUT ${admin}/c2/responsible`]: [204, null],
        [`POST ${admin}/c1/visits`]: [204, null],
      })
    )
    await press("Yo me encargo de Julio")
    await waitFor(() =>
      expect(sent(fetchMock, "PUT", `${admin}/c2/responsible`)).toEqual([
        { accountId: null, version: 1 },
      ])
    )
    expect(screen.queryByText("Algo salió mal")).toBeNull()
    await press("Proponer una visita")
    fireEvent.change(screen.getByLabelText("Día"), {
      target: { value: "2099-01-04" },
    })
    fireEvent.change(screen.getByLabelText("Hora"), {
      target: { value: "15:00" },
    })
    await userEvent.click(screen.getByLabelText("Leo"))
    expect(
      screen.getByRole("button", { name: "Proponer la visita" })
    ).toBeDisabled()
    await userEvent.click(screen.getByLabelText("Luz"))
    await press("Proponer la visita")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${admin}/c1/visits`)).toEqual([
        {
          day: "2099-01-04",
          at: "15:00",
          companions: ["a4", "a5"],
          version: 2,
        },
      ])
    )
  })

  it("asks the person how it went, and closes what went wrong", async () => {
    const fetchMock = open(
      "/administracion/acompanamiento",
      as(carer, {
        [`GET ${admin}`]: desk([
          {
            ...managed,
            talkPending: true,
            visitsDone: 1,
            visit: { ...visit, status: "DONE" },
          },
          {
            ...managed,
            id: "c2",
            name: "Julio",
            visit,
          },
        ]),
        [`GET ${incidents}`]: [
          200,
          [
            {
              id: "i1",
              person: "Rosa",
              reporter: "Rosa",
              about: "Leo",
              text: "Pidió dinero",
              createdAt: "2026-12-29T15:00:00Z",
              reviewer: null,
              outcome: null,
              reviewedAt: null,
            },
          ],
        ],
        [`POST ${admin}/c1/talk`]: [204, null],
        [`POST ${admin}/c2/visits/v1/acceptance`]: [204, null],
        [`POST ${incidents}/i1/review`]: [204, null],
      })
    )
    await press("Ya hablé con la persona")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${admin}/c1/talk`)).toEqual([
        { version: 2 },
      ])
    )
    expect(
      screen.queryByRole("button", { name: "Proponer una visita" })
    ).toBeNull()
    await press("La persona aceptó")
    await press("Sí, aceptó")
    await waitFor(() =>
      expect(
        sent(fetchMock, "POST", `${admin}/c2/visits/v1/acceptance`)
      ).toHaveLength(1)
    )
    await userEvent.type(
      screen.getByLabelText("Qué se hizo"),
      "Hablamos con los dos"
    )
    await press("Guardar y cerrar")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${incidents}/i1/review`)).toEqual([
        { outcome: "Hablamos con los dos" },
      ])
    )
  })

  it("lets the office write one down only with permission", async () => {
    const fetchMock = open(
      "/administracion/fichas/r1",
      as(pastor, {
        "GET /api/v1/admin/records/r1": [
          200,
          {
            recordId: "r1",
            displayName: null,
            code: null,
            self: false,
            contact: null,
            official: null,
            history: [],
          },
        ],
        [`POST ${admin}`]: [204, null],
      })
    )
    await press("Pedir acompañamiento en casa")
    await userEvent.click(screen.getByLabelText("Ayuda en la casa"))
    expect(screen.getByRole("button", { name: "Enviar" })).toBeDisabled()
    await userEvent.click(screen.getByLabelText("Me dio permiso para anotarlo"))
    await press("Enviar")
    expect(await screen.findByText(/Ya lo recibieron/)).toBeVisible()
    expect(sent(fetchMock, "POST", admin)).toEqual([
      { recordId: "r1", help: ["HOUSE"], allowed: true },
    ])
  })

  it("is closed for who does not care for people", async () => {
    const fetchMock = open("/administracion/acompanamiento", as(visitor, {}))
    expect(
      await screen.findByText(/Solo los pastores y el equipo de protección/)
    ).toBeVisible()
    expect(fetchMock.mock.calls.some(([url]) => url === admin)).toBe(false)
  })
})

describe("the inventory of donations", () => {
  const member = {
    ...visitor,
    displayName: "Ana",
    verification: "VERIFIED",
    communityAccess: true,
  }
  const officer = { ...member, attendsNeeds: true }
  const team = {
    works: true,
    officer: false,
    keeper: false,
    health: false,
    waiting: 1,
  }
  const lot = {
    id: "l1",
    category: "FOOD",
    name: "Atún",
    size: null,
    measure: "CAN",
    quantity: 12,
    expiresOn: "2099-01-04",
    expired: false,
    soon: false,
    prescription: false,
    needsCheck: false,
    version: 3,
  }
  const syrup = {
    ...lot,
    id: "l2",
    category: "MEDICINES",
    name: "Jarabe",
    measure: "BOTTLE",
    quantity: 1,
    needsCheck: true,
  }
  const wanted: Reply = [
    200,
    [
      { category: "CLOTHES", level: "ENOUGH", note: "Ya hay mucha ropa" },
      { category: "FOOD", level: "URGENT", note: "Enlatados" },
    ],
  ]
  const as = (account: object, more: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    "GET /api/v1/supplies/wanted": wanted,
    "GET /api/v1/store": [200, { offers: [], lots: [lot] }] as Reply,
    "GET /api/v1/store/handovers": [200, []] as Reply,
    "GET /api/v1/store/deliveries": [200, []] as Reply,
    "GET /api/v1/store/kits": [200, []] as Reply,
    ...more,
  })
  const sent = (
    fetchMock: ReturnType<typeof open>,
    method: string,
    url: string
  ) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => init?.body && JSON.parse(init.body as string))
  const press = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }))
  const type = async (label: string, text: string) => {
    const field = await screen.findByLabelText(label)
    await userEvent.clear(field)
    await userEvent.type(field, text)
  }

  it("tells anyone what is needed, the most urgent first", async () => {
    open("/se-necesita", {
      "GET /bff/session": session(false),
      "GET /api/v1/supplies/wanted": wanted,
    })
    expect(await screen.findByText("Enlatados")).toBeVisible()
    const titles = screen
      .getAllByRole("heading", { level: 2 })
      .map(({ textContent }) => textContent)
    expect(titles.slice(0, 2)).toEqual(["Urgente", "Por ahora no, gracias"])
    expect(screen.queryByText("Avisar qué voy a traer")).toBeNull()
  })

  it("suggests something better when there is plenty, and lets the person decide", async () => {
    const fetchMock = open(
      "/donaciones",
      as(member, {
        "GET /api/v1/community/sharing": [200, { gifts: [], things: [] }],
        "GET /api/v1/me/sharing": [
          200,
          {
            requirement: null,
            gifts: [],
            needs: [],
            things: [],
            lent: [],
            borrowed: [],
          },
        ],
        "GET /api/v1/me/medicines": [200, { cleared: false, waiting: [] }],
        "GET /api/v1/me/store": [200, { ...team, works: false, waiting: 0 }],
        "GET /api/v1/me/supplies": [
          200,
          [{ ...lot, id: "o1", status: "EXPECTED", reason: null }],
        ],
        "POST /api/v1/me/supplies": [204, null],
        "DELETE /api/v1/me/supplies/o1": [204, null],
      })
    )
    expect(await screen.findByText("Atún: 12 latas")).toBeVisible()
    expect(screen.queryByText("Abrir el inventario")).toBeNull()
    await press("Traer insumos")
    await userEvent.selectOptions(screen.getByLabelText("Categoría"), "CLOTHES")
    expect(
      await screen.findByText("Por ahora hay suficiente de esto.")
    ).toBeVisible()
    expect(
      screen.getByText("Alimentos no perecederos y enlatados (urgente)")
    ).toBeVisible()
    await type("Qué es", "Camisetas")
    await type("Talla (opcional)", "M")
    await type("Cantidad", "4")
    await press("Voy a traerlo")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", "/api/v1/me/supplies")).toEqual([
        {
          category: "CLOTHES",
          name: "Camisetas",
          size: "M",
          measure: "UNIT",
          quantity: 4,
          fit: false,
        },
      ])
    )
    await press("Ya no lo traigo")
    await press("Sí, quitarlo")
    await waitFor(() =>
      expect(sent(fetchMock, "DELETE", "/api/v1/me/supplies/o1")).toHaveLength(
        1
      )
    )
  })

  it("counts what arrives, corrects it and says why", async () => {
    const offer = {
      ...lot,
      id: "o1",
      giver: "Beto",
      mine: false,
      createdAt: "2026-12-29T15:00:00Z",
    }
    const fetchMock = open(
      "/donaciones/inventario",
      as(member, {
        "GET /api/v1/me/store": [200, { ...team, keeper: true }],
        "GET /api/v1/store": [200, { offers: [offer], lots: [lot] }],
        "POST /api/v1/store/offers/o1/arrival": [204, null],
        "POST /api/v1/store/lots/l1/discard": [204, null],
        "GET /api/v1/store/lots/l1/movements": [
          200,
          [
            {
              kind: "DISCARDED",
              change: -2,
              reason: "Golpeadas",
              who: "Paola",
              when: "2026-12-29T15:00:00Z",
            },
          ],
        ],
      })
    )
    await press("Ya llegó: Atún")
    await type("Cantidad", "10")
    expect(
      screen.getByRole("button", { name: "Sumar al inventario" })
    ).toBeDisabled()
    // Medicines are not for who keeps the inventory.
    expect(screen.queryByRole("option", { name: "Medicinas" })).toBeNull()
    await userEvent.type(
      screen.getByLabelText("Fecha de vencimiento"),
      "2099-01-04"
    )
    await press("Sumar al inventario")
    await waitFor(() =>
      expect(
        sent(fetchMock, "POST", "/api/v1/store/offers/o1/arrival")
      ).toMatchObject([
        { category: "FOOD", quantity: 10, expiresOn: "2099-01-04" },
      ])
    )
    await press("Ver movimientos: Atún")
    expect(await screen.findByText(/Se descartó: Golpeadas/)).toBeVisible()
    await press("Descartar: Atún")
    await type("Cuánto se descarta", "2")
    await type("Motivo", "Latas golpeadas")
    await press("Descartar")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", "/api/v1/store/lots/l1/discard")).toEqual([
        { quantity: 2, reason: "Latas golpeadas", version: 3 },
      ])
    )
    expect(
      screen.queryByRole("heading", { name: "Qué se necesita hoy" })
    ).toBeNull()
  })

  it("registers what an institution takes and shows the record to sign", async () => {
    const fetchMock = open(
      "/administracion/inventario",
      as(officer, {
        "GET /api/v1/me/store": [200, { ...team, officer: true }],
        "GET /api/v1/store": [200, { offers: [], lots: [lot, syrup] }],
        "PUT /api/v1/admin/wanted": [204, null],
        "POST /api/v1/store/deliveries/institution": [200, { id: "d1" }],
        "GET /api/v1/store/deliveries/d1": [
          200,
          {
            id: "d1",
            number: 7,
            kind: "INSTITUTION",
            destination: "Alcaldía de Cali",
            recipient: "Rosa Mena",
            role: "Gestora",
            who: "Ana",
            createdAt: "2026-12-29T15:00:00Z",
            lines: [{ ...lot, quantity: 5 }],
          },
        ],
      })
    )
    const row = await screen.findByRole("form", { name: "Pañales" })
    await userEvent.selectOptions(
      within(row).getByLabelText("Cuánto se necesita"),
      "NEEDED"
    )
    await userEvent.click(within(row).getByRole("button", { name: "Guardar" }))
    await waitFor(() =>
      expect(sent(fetchMock, "PUT", "/api/v1/admin/wanted")).toEqual([
        { category: "DIAPERS", level: "NEEDED", note: "" },
      ])
    )
    await press("Nueva entrega")
    await type("Institución", "Alcaldía de Cali")
    await type("Nombre de quien recibe", "Rosa Mena")
    await type("Cargo de quien recibe", "Gestora")
    // It has not been checked, so it cannot leave.
    expect(screen.queryByLabelText("Jarabe")).toBeNull()
    await type("Atún", "5")
    await press("Registrar la entrega")
    expect(
      await screen.findByText("Acta de entrega de donaciones 7")
    ).toBeVisible()
    expect(screen.getByText("Firma de quien recibe")).toBeVisible()
    expect(
      sent(fetchMock, "POST", "/api/v1/store/deliveries/institution")
    ).toEqual([
      {
        institution: "Alcaldía de Cali",
        recipient: "Rosa Mena",
        role: "Gestora",
        lines: [{ lotId: "l1", quantity: 5 }],
      },
    ])
  })

  it("lets the health team check a medicine and hand it over with its prescription", async () => {
    const fetchMock = open(
      "/donaciones/inventario",
      as(member, {
        "GET /api/v1/me/store": [200, { ...team, health: true }],
        "GET /api/v1/store": [200, { offers: [], lots: [syrup] }],
        "GET /api/v1/store/handovers": [
          200,
          [
            {
              needId: "n1",
              person: "Beto",
              mine: false,
              able: true,
              prescription: true,
              lines: [{ ...syrup, quantity: 1 }],
              version: 2,
            },
          ],
        ],
        "POST /api/v1/store/lots/l2/check": [204, null],
        "POST /api/v1/store/handovers/n1": [204, null],
      })
    )
    await userEvent.click(await screen.findByLabelText("Exige fórmula médica"))
    await press("Está bien: Jarabe")
    await press("Ya se entregó a Beto")
    const confirm = screen.getByRole("button", { name: "Sí, ya se entregó" })
    expect(confirm).toBeDisabled()
    await userEvent.click(screen.getByLabelText("Vi la fórmula médica vigente"))
    await userEvent.click(confirm)
    await waitFor(() =>
      expect(sent(fetchMock, "POST", "/api/v1/store/handovers/n1")).toEqual([
        { prescriptionSeen: true, version: 2 },
      ])
    )
    expect(sent(fetchMock, "POST", "/api/v1/store/lots/l2/check")).toEqual([
      { good: true, prescription: true },
    ])
    expect(screen.queryByText("Por llegar")).toBeNull()
  })

  it("sets something apart for a person who asked for help", async () => {
    const fetchMock = open(
      "/administracion/donaciones",
      as(officer, {
        "GET /api/v1/me/store": [200, { ...team, officer: true }],
        "GET /api/v1/admin/sharing": [
          200,
          {
            gifts: [],
            things: [],
            problems: [],
            medicinesChecked: true,
            needs: [
              {
                id: "n1",
                person: "Beto",
                mine: false,
                what: "Un mercado",
                medicine: false,
                status: "WAITING",
                giftId: null,
                gift: null,
                ready: false,
                prepared: false,
                prescription: false,
                createdAt: "2026-12-29T15:00:00Z",
                version: 1,
              },
            ],
          },
        ],
        "POST /api/v1/admin/needs/n1/supplies": [204, null],
      })
    )
    await press("Elegir del inventario para Beto")
    await type("Atún", "2")
    await press("Separar para entregar")
    await waitFor(() =>
      expect(
        sent(fetchMock, "POST", "/api/v1/admin/needs/n1/supplies")
      ).toEqual([{ version: 1, lines: [{ lotId: "l1", quantity: 2 }] }])
    )
  })

  const tuna = {
    category: "FOOD",
    name: "Atún",
    size: null,
    measure: "CAN",
    quantity: 3,
  }
  const kit = {
    id: "k1",
    name: "Mercado básico",
    families: 10,
    complete: 4,
    lines: [{ ...tuna, have: 12, missing: 18 }],
    version: 2,
  }

  it("says for how many families there is enough and asks for the rest", async () => {
    const fetchMock = open(
      "/administracion/inventario",
      as(officer, {
        "GET /api/v1/me/store": [200, { ...team, officer: true }],
        "GET /api/v1/store/kits": [200, [kit]],
        "POST /api/v1/admin/kits": [204, null],
        "PUT /api/v1/admin/kits/k1": [204, null],
        "DELETE /api/v1/admin/kits/k1": [204, null],
        "POST /api/v1/admin/kits/k1/request": [204, null],
      })
    )
    expect(await screen.findByText("4 de 10")).toBeVisible()
    expect(screen.getByText("Hay 12. Falta: 18 latas")).toBeVisible()
    await press("Pedir lo que falta: Mercado básico")
    expect(await screen.findByText(/hace falta: Atún/)).toBeVisible()
    await press("Pedirlo")
    await waitFor(() =>
      expect(
        sent(fetchMock, "POST", "/api/v1/admin/kits/k1/request")
      ).toHaveLength(1)
    )
    expect(await screen.findByText(/Ya aparece en/)).toBeVisible()

    await press("Nuevo mercado")
    await type("Nombre", "Mercado grande")
    await type("Para cuántas familias lo quieres", "5")
    const copy = screen.getByLabelText("Copiar del inventario (opcional)")
    await userEvent.selectOptions(copy, "Atún, por latas")
    await type("Cantidad por familia", "6")
    await press("Agregar")
    await userEvent.selectOptions(screen.getByLabelText("Categoría"), "HYGIENE")
    await type("Qué es", "Jabón")
    // It is saved even without pressing the button to add it.
    await type("Cantidad por familia", "1")
    await press("Guardar mercado")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", "/api/v1/admin/kits")).toEqual([
        {
          name: "Mercado grande",
          families: 5,
          version: 0,
          lines: [
            { ...tuna, size: "", quantity: 6 },
            {
              category: "HYGIENE",
              name: "Jabón",
              size: "",
              measure: "UNIT",
              quantity: 1,
            },
          ],
        },
      ])
    )

    await press("Cambiar: Mercado básico")
    await type("Para cuántas familias lo quieres", "8")
    await press("Guardar mercado")
    await waitFor(() =>
      expect(sent(fetchMock, "PUT", "/api/v1/admin/kits/k1")).toEqual([
        { name: "Mercado básico", families: 8, version: 2, lines: [tuna] },
      ])
    )
    await press("Quitar: Mercado básico")
    await press("Quitar")
    await waitFor(() =>
      expect(sent(fetchMock, "DELETE", "/api/v1/admin/kits/k1")).toHaveLength(1)
    )
  })

  it("fills a delivery with what some families receive", async () => {
    const fetchMock = open(
      "/donaciones/inventario",
      as(member, {
        "GET /api/v1/me/store": [200, { ...team, keeper: true }],
        "GET /api/v1/store/kits": [200, [kit]],
        "GET /api/v1/store/kits/k1/pick?families=2": [
          200,
          [{ lotId: "l1", quantity: 6 }],
        ],
      })
    )
    await screen.findByText("4 de 10")
    expect(screen.queryByRole("button", { name: "Nuevo mercado" })).toBeNull()
    await press("Nueva entrega")
    await userEvent.selectOptions(
      screen.getByLabelText("Llenar con un mercado (opcional)"),
      "k1"
    )
    await type("Para cuántas familias", "2")
    await press("Llenar cantidades")
    await waitFor(() => expect(screen.getByLabelText("Atún")).toHaveValue(6))
    expect(
      fetchMock.mock.calls.some(([url]) => String(url).includes("deliveries/"))
    ).toBe(false)
  })

  it("is closed for who has nothing to do in it", async () => {
    const fetchMock = open(
      "/donaciones/inventario",
      as(member, {
        "GET /api/v1/me/store": [200, { ...team, works: false }],
      })
    )
    expect(await screen.findByText(/El inventario es para/)).toBeVisible()
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/v1/store")).toBe(
      false
    )
  })
})

describe("giving and lending", () => {
  const catalogue = "/api/v1/community/sharing"
  const own = "/api/v1/me/sharing"
  const medicines = "/api/v1/me/medicines"
  const admin = "/api/v1/admin/sharing"
  const member = {
    ...visitor,
    displayName: "Ana",
    verification: "VERIFIED",
    communityAccess: true,
  }
  const nothing = {
    requirement: null,
    gifts: [],
    needs: [],
    things: [],
    lent: [],
    borrowed: [],
  }
  const as = (account: object, more: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    [`GET ${catalogue}`]: [200, { gifts: [], things: [] }] as Reply,
    [`GET ${own}`]: [200, nothing] as Reply,
    [`GET ${medicines}`]: [200, { cleared: false, waiting: [] }] as Reply,
    ...more,
  })
  const sent = (
    fetchMock: ReturnType<typeof open>,
    method: string,
    url: string
  ) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => init?.body && JSON.parse(init.body as string))
  const press = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }))
  const type = (label: string, text: string) =>
    userEvent.type(screen.getByLabelText(label), text)

  it("gives a medicine only with its date", async () => {
    const fetchMock = open(
      "/donaciones",
      as(member, { "POST /api/v1/me/gifts": [204, null] })
    )
    await press("Donar algo")
    await type("Qué donas", "Amoxicilina")
    expect(screen.queryByLabelText("Fecha de vencimiento")).toBeNull()
    await userEvent.click(screen.getByLabelText("Es una medicina"))
    await type("Fecha de vencimiento", "2099-01-04")
    await userEvent.click(screen.getByLabelText("Exige fórmula médica"))
    await userEvent.click(screen.getByLabelText(/Está cerrada/))
    await press("Donar")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", "/api/v1/me/gifts")).toEqual([
        {
          title: "Amoxicilina",
          details: "",
          medicine: { expiresOn: "2099-01-04", prescription: true, fit: true },
        },
      ])
    )
  })

  it("asks for what is there and for what is not", async () => {
    const fetchMock = open(
      "/donaciones",
      as(member, {
        [`GET ${catalogue}`]: [
          200,
          { gifts: [{ id: "g1", title: "Cuna", details: null }], things: [] },
        ],
        "POST /api/v1/me/needs": [204, null],
      })
    )
    await press("Lo necesito: Cuna")
    expect(await screen.findByText(/solo ellos lo ven/)).toBeVisible()
    await press("Pedir algo que necesito")
    await type("Qué necesitas", "Pañales etapa 3")
    await press("Pedir")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", "/api/v1/me/needs")).toEqual([
        { giftId: "g1", what: null, medicine: false },
        { giftId: null, what: "Pañales etapa 3", medicine: false },
      ])
    )
  })

  it("does not let take part without what is missing", async () => {
    open(
      "/donaciones",
      as(member, {
        [`GET ${own}`]: [200, { ...nothing, requirement: "ADULT" }],
      })
    )
    expect(
      await screen.findByRole("link", { name: "Ir a Tus datos" })
    ).toBeVisible()
    expect(screen.queryByRole("button", { name: "Donar algo" })).toBeNull()
  })

  const loan = {
    id: "l1",
    thingId: "t1",
    title: "Taladro",
    conditions: "Devolverlo limpio",
    other: "Beto",
    firstDay: "2020-01-04",
    lastDay: "2020-01-05",
    message: "Para una mudanza",
    status: "ASKED",
    iSaid: false,
    otherSaid: false,
    out: false,
    phone: null,
    problems: [],
  }

  it("lends: accepts, confirms and tells what went wrong", async () => {
    const replies = {
      "POST /api/v1/me/loans/l1/answer": [204, null] as Reply,
      "POST /api/v1/me/loans/l1/confirmation": [204, null] as Reply,
      "POST /api/v1/me/loans/l1/problem": [204, null] as Reply,
    }
    const asked = open(
      "/donaciones",
      as(member, {
        ...replies,
        [`GET ${own}`]: [200, { ...nothing, lent: [loan] }],
      })
    )
    expect(await screen.findByText("Espera tu respuesta")).toBeVisible()
    await press("Aceptar")
    await type("Tu teléfono (opcional)", "3001234567")
    await press("Aceptar el préstamo")
    await waitFor(() =>
      expect(sent(asked, "POST", "/api/v1/me/loans/l1/answer")).toEqual([
        { accepted: true, phone: "3001234567" },
      ])
    )
    cleanup()
    const lent = open(
      "/donaciones",
      as(member, {
        ...replies,
        [`GET ${own}`]: [
          200,
          {
            ...nothing,
            borrowed: [
              { ...loan, status: "LENT", out: true, phone: "+573001234567" },
            ],
          },
        ],
      })
    )
    expect(await screen.findByText("Lo tienes tú")).toBeVisible()
    expect(
      screen.getByRole("link", { name: "Llamar al +573001234567" })
    ).toBeVisible()
    expect(screen.queryByRole("button", { name: "Cancelar" })).toBeNull()
    await press("Contar que algo salió mal")
    await type("¿Qué pasó?", "Se dañó el motor")
    await press("Enviar")
    await press("Ya se devolvió")
    await press("Sí, se devolvió")
    await waitFor(() =>
      expect(sent(lent, "POST", "/api/v1/me/loans/l1/confirmation")).toEqual([
        { back: true },
      ])
    )
    expect(sent(lent, "POST", "/api/v1/me/loans/l1/problem")).toEqual([
      { text: "Se dañó el motor" },
    ])
  })

  it("borrows for some days and offers a thing", async () => {
    const fetchMock = open(
      "/donaciones",
      as(member, {
        [`GET ${catalogue}`]: [
          200,
          {
            gifts: [],
            things: [
              {
                id: "t1",
                title: "Carpa",
                details: null,
                conditions: "Guardarla seca",
                owner: "Beto",
                mine: false,
                taken: [{ firstDay: "2099-01-04", lastDay: "2099-01-04" }],
              },
            ],
          },
        ],
        "POST /api/v1/me/things/t1/loans": [204, null],
        "POST /api/v1/me/things": [204, null],
      })
    )
    expect(await screen.findByText(/Ocupado: .*4 de enero/)).toBeVisible()
    await press("Pedir prestado: Carpa")
    await type("Desde", "2099-02-01")
    await type("Hasta", "2099-02-03")
    await press("Pedir")
    await press("Prestar algo")
    await type("Qué prestas", "Taladro")
    await type("Tus condiciones", "Devolverlo limpio")
    await press("Prestar")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", "/api/v1/me/things")).toHaveLength(1)
    )
    expect(sent(fetchMock, "POST", "/api/v1/me/things/t1/loans")).toEqual([
      {
        firstDay: "2099-02-01",
        lastDay: "2099-02-03",
        message: "",
        phone: "",
      },
    ])
  })

  it("shows what is theirs and confirms what they received", async () => {
    const fetchMock = open(
      "/donaciones",
      as(member, {
        [`GET ${own}`]: [
          200,
          {
            ...nothing,
            needs: [
              {
                id: "n1",
                what: "Pañales",
                medicine: false,
                status: "HANDED",
                gift: "Pañales etapa 3",
                ready: false,
                prescription: false,
                reason: null,
              },
            ],
            gifts: [
              {
                id: "g1",
                title: "Cuna",
                details: null,
                status: "RETURNED",
                atChurch: false,
                expiresOn: null,
                reason: "Está rota",
              },
            ],
          },
        ],
        "POST /api/v1/me/needs/n1/confirmation": [204, null],
        "DELETE /api/v1/me/gifts/g1": [204, null],
      })
    )
    expect(
      await screen.findByText("No se pudo recibir: Está rota")
    ).toBeVisible()
    await press("Ya lo recibí")
    await press("Retirar")
    await press("Sí, retirarlo")
    await waitFor(() =>
      expect(sent(fetchMock, "DELETE", "/api/v1/me/gifts/g1")).toHaveLength(1)
    )
    expect(
      sent(fetchMock, "POST", "/api/v1/me/needs/n1/confirmation")
    ).toHaveLength(1)
  })

  it("checks a medicine without learning who it is for", async () => {
    const fetchMock = open(
      "/donaciones",
      as(member, {
        [`GET ${medicines}`]: [
          200,
          {
            cleared: true,
            waiting: [
              {
                id: "g1",
                title: "Amoxicilina",
                details: null,
                expiresOn: "2099-01-04",
                prescription: true,
              },
            ],
          },
        ],
        [`POST ${medicines}/g1/check`]: [204, null],
      })
    )
    // Who gave it said so, and nobody takes it away.
    await userEvent.click(await screen.findByLabelText("Exige fórmula médica"))
    await press("Está bien: Amoxicilina")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${medicines}/g1/check`)).toEqual([
        { good: true, prescription: true },
      ])
    )
  })

  const gift = {
    id: "g1",
    title: "Amoxicilina",
    details: null,
    giver: "Ana",
    mine: false,
    status: "AVAILABLE",
    atChurch: false,
    expiresOn: "2099-01-04",
    prescription: true,
    checked: false,
    createdAt: "2026-12-29T15:00:00Z",
    version: 2,
  }
  const need = {
    id: "n1",
    person: "Beto",
    mine: false,
    what: "Un antibiótico",
    medicine: true,
    status: "WAITING",
    giftId: null,
    gift: null,
    ready: false,
    prescription: false,
    createdAt: "2026-12-29T15:00:00Z",
    version: 1,
  }
  const desk = (more: object): Reply => [
    200,
    {
      gifts: [],
      needs: [],
      things: [],
      problems: [],
      medicinesChecked: true,
      ...more,
    },
  ]

  it("chooses what each person receives and looks at the prescription", async () => {
    const post = "/api/v1/admin/needs/n1"
    const first = open(
      "/administracion/donaciones",
      as(pastor, {
        [`GET ${admin}`]: desk({
          gifts: [
            gift,
            { ...gift, id: "g2", title: "Cuna", status: "WAITING" },
          ],
          needs: [need],
          medicinesChecked: false,
        }),
        [`POST ${post}/gift`]: [204, null],
        "POST /api/v1/admin/gifts/g2/publication": [204, null],
        "POST /api/v1/admin/gifts/g1/arrival": [204, null],
      })
    )
    expect(
      await screen.findByText(/Nadie puede revisar medicinas todavía/)
    ).toBeVisible()
    await press("Publicar: Cuna")
    await press("Elegir qué se le entrega a Beto")
    await userEvent.selectOptions(screen.getByLabelText("Donación"), "g1")
    await press("Entregarle esto")
    await press("Ya llegó a la iglesia")
    await press("Sí, ya llegó")
    await waitFor(() =>
      expect(sent(first, "POST", "/api/v1/admin/gifts/g1/arrival")).toEqual([
        { version: 2 },
      ])
    )
    expect(sent(first, "POST", `${post}/gift`)).toEqual([
      { giftId: "g1", version: 1 },
    ])
    cleanup()
    const second = open(
      "/administracion/donaciones",
      as(pastor, {
        [`GET ${admin}`]: desk({
          needs: [
            {
              ...need,
              status: "ASSIGNED",
              giftId: "g1",
              gift: "Amoxicilina",
              ready: true,
              prescription: true,
            },
          ],
        }),
        [`POST ${post}/handover`]: [204, null],
      })
    )
    await press("Ya se entregó")
    const yes = screen.getByRole("button", { name: "Sí, ya se entregó" })
    expect(yes).toBeDisabled()
    await userEvent.click(screen.getByLabelText("Vi la fórmula médica vigente"))
    await userEvent.click(yes)
    await waitFor(() =>
      expect(sent(second, "POST", `${post}/handover`)).toEqual([
        { prescriptionSeen: true, version: 1 },
      ])
    )
  })

  it("helps when a loan went wrong and leaves their own to others", async () => {
    const url = "/api/v1/admin/loan-problems/p1/review"
    const fetchMock = open(
      "/administracion/donaciones",
      as(pastor, {
        [`GET ${admin}`]: desk({
          things: [
            {
              id: "t1",
              title: "Carpa",
              details: null,
              conditions: "Guardarla seca",
              owner: "Esteban",
              mine: true,
              createdAt: "2026-12-29T15:00:00Z",
              version: 1,
            },
          ],
          problems: [
            {
              id: "p1",
              title: "Taladro",
              owner: "Ana",
              borrower: "Beto",
              fromOwner: true,
              text: "No lo devuelve",
              out: true,
              createdAt: "2026-12-29T15:00:00Z",
            },
          ],
        }),
        [`POST ${url}`]: [204, null],
      })
    )
    expect(await screen.findByText(/Lo atiende otra persona/)).toBeVisible()
    expect(screen.queryByRole("button", { name: "Publicar: Carpa" })).toBeNull()
    await type("Qué acordaron", "Lo paga en dos partes")
    await userEvent.click(screen.getByLabelText("El préstamo termina aquí"))
    await press("Guardar y cerrar")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", url)).toEqual([
        { outcome: "Lo paga en dos partes", ended: true },
      ])
    )
  })

  it("keeps the needs from everyone else", async () => {
    const fetchMock = open("/administracion/donaciones", as(member, {}))
    expect(
      await screen.findByText(/Solo los pastores y la secretaría/)
    ).toBeVisible()
    expect(fetchMock.mock.calls.some(([url]) => url === admin)).toBe(false)
  })
})

describe("emergencies", () => {
  const current = "/api/v1/community/emergencies"
  const tasks = "/api/v1/me/emergency-tasks"
  const lead = "/api/v1/emergencies"
  const answer = "/api/v1/me/emergencies/e1/answer"
  const member = { ...visitor, displayName: "Rosa", communityAccess: true }
  const emergency = {
    id: "e1",
    title: "Creciente del río",
    zone: "Alfonso López",
    closedZones: "El jarillón",
    openedAt: "2026-12-29T15:00:00Z",
    bulletins: [
      {
        id: "b1",
        text: "Suban al segundo piso",
        source: null,
        link: null,
        at: "2026-12-29T15:00:00Z",
      },
      {
        id: "b2",
        text: "Eviten el puente",
        source: "Bomberos",
        link: "https://ejemplo.test/a",
        at: "2026-12-29T15:10:00Z",
      },
    ],
    answer: null,
    offer: null,
    coming: false,
  }
  const task = {
    id: "t1",
    emergency: "Creciente del río",
    zone: "Alfonso López",
    closedZones: null,
    accepted: false,
    going: false,
    helpers: ["Leo", "Luz"],
    name: null,
    needs: [],
    people: null,
  }
  const led = {
    id: "e1",
    title: "Creciente del río",
    zone: "Alfonso López",
    closedZones: null,
    openedAt: "2026-12-29T15:00:00Z",
    closedAt: null,
    summary: null,
    version: 4,
  }
  const board = {
    emergency: led,
    bulletins: [],
    well: 2,
    people: 7,
    requests: [
      {
        accountId: "a1",
        name: "Rosa",
        needs: ["FOOD"],
        people: 3,
        place: "Calle inventada 7",
        note: null,
        helped: false,
        at: "2026-12-29T15:00:00Z",
        sent: null,
      },
    ],
    offers: [],
    helpers: [
      { id: "h1", name: "Leo", code: "1" },
      { id: "h2", name: "Luz", code: "2" },
    ],
    team: [],
    trusted: [{ id: "h3", name: "Tere", code: "3" }],
    pastor: true,
  }
  const as = (account: object, more: Record<string, Reply>) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    [`GET ${current}`]: [
      200,
      { open: [emergency], need: null, mayOpen: false },
    ] as Reply,
    [`GET ${tasks}`]: [200, []] as Reply,
    ...more,
  })
  const sent = (
    fetchMock: ReturnType<typeof open>,
    method: string,
    url: string
  ) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => init?.body && JSON.parse(init.body as string))
  const press = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }))

  it("keeps the authorities apart and lets the person ask for help", async () => {
    const fetchMock = open(
      "/emergencias",
      as(member, { [`PUT ${answer}`]: [204, null] })
    )
    expect(
      await screen.findByRole("link", { name: "Llamar al 123" })
    ).toHaveAttribute("href", "tel:123")
    const official = await screen.findByRole("heading", {
      name: "Lo que dicen las autoridades",
    })
    const part = within(official.closest("section")!)
    expect(part.getByText("Eviten el puente")).toBeVisible()
    expect(part.queryByText("Suban al segundo piso")).toBeNull()
    expect(screen.queryByText("Activar una emergencia")).toBeNull()
    await press("Necesito ayuda")
    const button = screen.getByRole("button", { name: "Enviar" })
    expect(button).toBeDisabled()
    await userEvent.click(screen.getByLabelText("Comida o agua"))
    await userEvent.type(screen.getByLabelText("¿Dónde estás?"), "Calle 7")
    await userEvent.click(button)
    await waitFor(() =>
      expect(sent(fetchMock, "PUT", answer)).toEqual([
        {
          well: false,
          needs: ["FOOD"],
          people: 1,
          place: "Calle 7",
          note: "",
        },
      ])
    )
  })

  it("asks for permission before keeping the answer", async () => {
    open(
      "/emergencias",
      as(member, {
        [`GET ${current}`]: [
          200,
          { open: [emergency], need: "CONSENT", mayOpen: false },
        ],
        "GET /api/v1/me/privacy": [
          200,
          {
            policyVersion: 1,
            choices: [{ purpose: "PERSONAL_DATA", status: "NOT_GIVEN" }],
          },
        ],
      })
    )
    expect(
      await screen.findByText(
        "Para guardar tu respuesta, primero danos permiso."
      )
    ).toBeVisible()
    expect(screen.queryByRole("button", { name: "Estoy bien" })).toBeNull()
    expect(screen.getByText("Suban al segundo piso")).toBeVisible()
  })

  it("shows the place only to who goes, when everyone accepted", async () => {
    const fetchMock = open(
      "/emergencias",
      as(member, {
        [`GET ${tasks}`]: [200, [task]],
        [`POST ${tasks}/t1/answer`]: [204, null],
      })
    )
    expect(await screen.findByText("Alguien necesita ayuda")).toBeVisible()
    expect(screen.queryByText("Ver el lugar")).toBeNull()
    await press("Puedo ir")
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${tasks}/t1/answer`)).toEqual([
        { going: true },
      ])
    )
    cleanup()
    open(
      "/emergencias",
      as(member, {
        [`GET ${tasks}`]: [
          200,
          [
            {
              ...task,
              accepted: true,
              going: true,
              name: "Rosa",
              needs: ["FOOD"],
              people: 3,
            },
          ],
        ],
        [`GET ${tasks}/t1/place`]: [
          200,
          { place: "Calle inventada 7", note: null },
        ],
      })
    )
    await press("Ver el lugar")
    expect(await screen.findByText("Calle inventada 7")).toBeVisible()
    expect(screen.getByRole("button", { name: "Ya ayudamos" })).toBeVisible()
  })

  it("alerts everyone only after confirming", async () => {
    const fetchMock = open(
      "/emergencias",
      as(
        { ...pastor, communityAccess: true },
        {
          [`GET ${current}`]: [200, { open: [], need: null, mayOpen: true }],
          [`GET ${lead}`]: [200, []],
          [`POST ${lead}`]: [201, { id: "e1" }],
          [`GET ${lead}/e1`]: [200, board],
        }
      )
    )
    await press("Activar una emergencia")
    await userEvent.type(screen.getByLabelText("Qué pasa"), "Creciente del río")
    await userEvent.type(screen.getByLabelText("Dónde"), "Alfonso López")
    await userEvent.type(
      screen.getByLabelText("Qué debe hacer la comunidad"),
      "Suban al segundo piso"
    )
    await press("Activar y avisar a todos")
    expect(sent(fetchMock, "POST", lead)).toEqual([])
    await press("Sí, activar")
    expect(
      await screen.findByRole("heading", { name: "Necesitan ayuda" })
    ).toBeVisible()
    expect(sent(fetchMock, "POST", lead)).toHaveLength(1)
  })

  it("never sends one person alone nor without checking the place", async () => {
    const fetchMock = open(
      "/emergencias/e1",
      as(
        { ...pastor, communityAccess: true },
        {
          [`GET ${lead}/e1`]: [200, board],
          [`POST ${lead}/e1/tasks`]: [204, null],
          [`PUT ${lead}/e1/team/h3`]: [204, null],
        }
      )
    )
    await press("Enviar personas a Rosa")
    const button = screen.getByRole("button", { name: "Pedirles que vayan" })
    await userEvent.click(screen.getByLabelText("Leo"))
    await userEvent.click(
      screen.getByLabelText("El lugar no está en una zona cerrada")
    )
    expect(button).toBeDisabled()
    await userEvent.click(screen.getByLabelText("Luz"))
    await userEvent.click(button)
    await waitFor(() =>
      expect(sent(fetchMock, "POST", `${lead}/e1/tasks`)).toEqual([
        { accountId: "a1", helpers: ["h1", "h2"], safe: true },
      ])
    )
    await userEvent.selectOptions(
      screen.getByLabelText("Agregar a alguien"),
      "Tere"
    )
    await press("Agregar")
    await waitFor(() =>
      expect(sent(fetchMock, "PUT", `${lead}/e1/team/h3`)).toHaveLength(1)
    )
  })

  it("is announced on the home page while it lasts", async () => {
    open("/inicio", as(member, { "GET /api/v1/events": [200, []] }))
    expect(
      await screen.findByText("Emergencia: Creciente del río")
    ).toBeVisible()
    expect(
      screen.getByRole("link", { name: "Abrir Emergencias" })
    ).toHaveAttribute("href", "/emergencias")
  })
})

describe("workshops and mentoring", () => {
  const all = "/api/v1/community/learning"
  const desk = "/api/v1/admin/learning"
  const seats = "/api/v1/me/workshops/w1/seats"
  const member = { ...visitor, displayName: "Rosa", communityAccess: true }
  const workshop = {
    id: "w1",
    title: "Pan casero",
    about: "Una mañana para aprender",
    place: "Salón 2",
    startsAt: "2099-01-10T09:00",
    endsAt: "2099-01-10T12:00",
    capacity: 10,
    host: "Leo",
    hostId: "h1",
    mine: false,
    open: true,
    free: 2,
    waiting: 0,
    minors: true,
    minorsNow: true,
    status: "PUBLISHED",
    answer: null,
    version: 2,
    seats: [],
  }
  const mentor = {
    id: "h1",
    name: "Leo",
    areas: ["STUDY", "WORK"],
    about: "Ayudo con Excel",
    free: 1,
    minors: false,
  }
  const mentoring = {
    id: "m1",
    guiding: true,
    other: "Ana",
    otherId: "a1",
    minor: true,
    minorName: "Sofía",
    topic: "Aprender Excel",
    weeks: 4,
    status: "ASKED",
    endsOn: null,
    createdAt: "2026-12-29T15:00:00Z",
    paused: false,
    phone: null,
    version: 1,
  }
  const learning = {
    need: null,
    office: false,
    mayTeachMinors: false,
    minors: [{ id: "s1", name: "Sofía" }],
    workshops: [workshop],
    mentors: [mentor],
    offer: null,
    mentorings: [],
  }
  const as = (
    change: object,
    more: Record<string, Reply> = {},
    account: object = member
  ) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    [`GET ${all}`]: [200, { ...learning, ...change }] as Reply,
    ...more,
  })
  const sent = (fetchMock: ReturnType<typeof open>, url: string) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === "POST")
      .map(([, init]) => init?.body && JSON.parse(init.body as string))
  const press = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }))

  it("signs up the reader and the minors they represent", async () => {
    const fetchMock = open(
      "/talleres",
      as({}, { [`POST ${seats}`]: [204, null] })
    )
    expect(await screen.findByText("Quedan 2 cupos")).toBeVisible()
    await press("Inscribirme en Pan casero")
    await press("Inscribir a Sofía en Pan casero")
    await waitFor(() =>
      expect(sent(fetchMock, seats)).toEqual([
        { minorId: null },
        { minorId: "s1" },
      ])
    )
    expect(
      screen.getAllByRole("link", { name: "Denunciar a Leo" })[0]
    ).toHaveAttribute("href", "/perfil/seguridad/denunciar?persona=h1")
  })

  it("says the place in the waiting list and what was cancelled", async () => {
    open(
      "/talleres",
      as({
        workshops: [
          {
            ...workshop,
            free: 0,
            waiting: 2,
            minorsNow: false,
            seats: [{ id: "p1", minorId: null, minorName: null, waiting: 2 }],
          },
          {
            ...workshop,
            id: "w2",
            title: "Costura",
            open: false,
            status: "CANCELLED",
            answer: "Estoy de viaje",
          },
        ],
      })
    )
    expect(
      await screen.findByText("Estás en la lista de espera, en el puesto 2.")
    ).toBeVisible()
    expect(screen.getByRole("button", { name: "Ya no voy" })).toBeVisible()
    expect(screen.getByText(/Motivo: Estoy de viaje/)).toBeVisible()
    expect(screen.queryByRole("button", { name: /Inscribir/ })).toBeNull()
  })

  it("sends a workshop to the office with the hours of the church", async () => {
    const fetchMock = open(
      "/talleres",
      as({}, { "POST /api/v1/me/workshops": [204, null] })
    )
    await press("Proponer un taller")
    await userEvent.type(screen.getByLabelText("Qué enseñas"), "Costura")
    await userEvent.type(
      screen.getByLabelText("De qué se trata"),
      "Coser un botón"
    )
    await userEvent.type(screen.getByLabelText("Lugar"), "Salón 1")
    await userEvent.type(screen.getByLabelText("Día"), "2099-02-01")
    await userEvent.type(screen.getByLabelText("Hora en que empieza"), "09:00")
    await userEvent.type(screen.getByLabelText("Hora en que termina"), "11:00")
    expect(screen.queryByLabelText(/También pueden ir menores/)).toBeNull()
    await press("Enviar a la oficina")
    await waitFor(() =>
      expect(sent(fetchMock, "/api/v1/me/workshops")).toEqual([
        {
          title: "Costura",
          about: "Coser un botón",
          place: "Salón 1",
          startsAt: "2099-02-01T09:00",
          endsAt: "2099-02-01T11:00",
          capacity: 15,
          minors: false,
        },
      ])
    )
  })

  it("asks a mentor without the phone unless the person wants", async () => {
    const ask = "/api/v1/community/mentors/h1/requests"
    const fetchMock = open(
      "/talleres",
      as({}, { [`POST ${ask}`]: [204, null] })
    )
    await press("Pedir mentoría a Leo")
    expect(screen.queryByLabelText("Para quién")).toBeNull()
    await userEvent.type(screen.getByLabelText("Tema"), "Aprender Excel")
    await press("Enviar")
    await waitFor(() =>
      expect(sent(fetchMock, ask)).toEqual([
        {
          minorId: null,
          topic: "Aprender Excel",
          weeks: 4,
          sharesPhone: false,
        },
      ])
    )
  })

  it("accepts the same terms and speaks only with the adult", async () => {
    const answer = "/api/v1/me/mentorings/m1/answer"
    const fetchMock = open(
      "/talleres",
      as({ mentorings: [mentoring] }, { [`POST ${answer}`]: [204, null] })
    )
    expect(
      await screen.findByText(/Habla solo con Ana, nunca con el menor/)
    ).toBeVisible()
    await userEvent.click(screen.getByLabelText("Compartir mi teléfono"))
    await press("Aceptar")
    await waitFor(() =>
      expect(sent(fetchMock, answer)).toEqual([
        { topic: "Aprender Excel", weeks: 4, sharesPhone: true, version: 1 },
      ])
    )
  })

  it("asks for permission before anything else", async () => {
    open("/talleres", as({ need: "ADULT", workshops: [], mentors: [] }))
    expect(await screen.findByText(/son para mayores de edad/)).toBeVisible()
    expect(screen.queryByText("Proponer un taller")).toBeNull()
  })

  it("lets the office publish, refuse with a reason and stop", async () => {
    const decision = `${desk}/workshops/w1/decision`
    const fetchMock = open("/administracion/talleres", {
      ...as({}, {}, { ...pastor, attendsNeeds: true }),
      [`GET ${desk}`]: [
        200,
        {
          workshops: [
            { ...workshop, status: "WAITING", signedUp: 0, own: false },
          ],
          mentors: [
            {
              ...mentor,
              places: 1,
              status: "WAITING",
              own: true,
              version: 1,
            },
          ],
          mentorings: [
            {
              id: "m1",
              mentor: "Leo",
              person: "Ana",
              minor: true,
              topic: "Aprender Excel",
              status: "ACTIVE",
              endsOn: "2099-02-01",
              paused: true,
              own: false,
            },
          ],
        },
      ],
      [`POST ${decision}`]: [204, null],
      [`POST ${desk}/mentorings/m1/stop`]: [204, null],
    })
    await press("Publicar: Pan casero")
    expect(screen.queryByRole("button", { name: "Publicar: Leo" })).toBeNull()
    await press("No publicar: Pan casero")
    await userEvent.type(
      screen.getByLabelText("Por qué no se publica"),
      "Falta el lugar"
    )
    await press("No publicar")
    await waitFor(() =>
      expect(sent(fetchMock, decision)).toEqual([
        { publish: true, reason: null, version: 2 },
        { publish: false, reason: "Falta el lugar", version: 2 },
      ])
    )
    expect(screen.getByText(/no tiene autorización vigente/)).toBeVisible()
    await press("Detener")
    await press("Sí, detenerla")
    await waitFor(() =>
      expect(sent(fetchMock, `${desk}/mentorings/m1/stop`)).toHaveLength(1)
    )
  })
})

describe("businesses and jobs", () => {
  const all = "/api/v1/community/market"
  const desk = "/api/v1/admin/market"
  const member = { ...visitor, displayName: "Rosa", communityAccess: true }
  const none = {
    paid: null,
    contact: null,
    employer: null,
    schedule: null,
    contract: null,
    pay: null,
  }
  const job = {
    ...none,
    id: "j1",
    kind: "JOB",
    title: "Auxiliar de bodega",
    about: "Recibir y ordenar",
    neighborhood: "Centro",
    employer: "Ferretería Luz",
    schedule: "Lunes a viernes",
    contract: "FIXED_TERM",
    pay: "Salario mínimo",
    owner: "Leo",
    ownerId: "h1",
    lastDay: "2099-01-28",
  }
  const business = {
    ...none,
    id: "b1",
    kind: "BUSINESS",
    title: "Tortas de Ana",
    about: "Tortas por encargo",
    neighborhood: "San Fernando",
    paid: true,
    owner: "Ana",
    ownerId: "a1",
    lastDay: "2099-06-28",
  }
  const own = {
    status: "PUBLISHED",
    answer: null,
    lapsed: false,
    mayConfirm: false,
    applications: 0,
    version: 2,
  }
  const market = {
    need: null,
    office: false,
    ads: [business, job],
    own: [],
    applications: [],
  }
  const as = (
    change: object,
    more: Record<string, Reply> = {},
    account: object = member
  ) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    [`GET ${all}`]: [200, { ...market, ...change }] as Reply,
    ...more,
  })
  const sent = (
    fetchMock: ReturnType<typeof open>,
    url: string,
    method = "POST"
  ) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => init?.body && JSON.parse(init.body as string))
  const press = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }))

  it("applies to a job without the phone unless the person wants", async () => {
    const url = "/api/v1/community/jobs/j1/applications"
    const fetchMock = open(
      "/emprendimientos",
      as({}, { [`POST ${url}`]: [204, null] })
    )
    expect(await screen.findByText("Término fijo")).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Postularme a Tortas de Ana" })
    ).toBeNull()
    await press("Postularme a Auxiliar de bodega")
    await userEvent.type(screen.getByLabelText("Tu experiencia"), "Dos años")
    await press("Enviar")
    await waitFor(() =>
      expect(sent(fetchMock, url)).toEqual([
        { message: "Dos años", sharesPhone: false },
      ])
    )
  })

  it("sends a job and a business with only what each one needs", async () => {
    const fetchMock = open(
      "/emprendimientos",
      as({}, { "POST /api/v1/me/ads": [204, null] })
    )
    await press("Publicar un anuncio")
    await userEvent.type(
      screen.getByLabelText("Nombre del emprendimiento"),
      "Costura"
    )
    await userEvent.type(screen.getByLabelText("Qué ofreces"), "Arreglo ropa")
    await userEvent.type(screen.getByLabelText("Barrio"), "Centro")
    await press("Enviar a la oficina")
    await waitFor(() =>
      expect(sent(fetchMock, "/api/v1/me/ads")).toEqual([
        {
          ...none,
          kind: "BUSINESS",
          title: "Costura",
          about: "Arreglo ropa",
          neighborhood: "Centro",
          paid: true,
        },
      ])
    )
    await press("Publicar un anuncio")
    await userEvent.selectOptions(
      screen.getByLabelText("Qué quieres publicar"),
      "Un empleo"
    )
    expect(
      screen.getByRole("button", { name: "Enviar a la oficina" })
    ).toBeDisabled()
    expect(screen.queryByLabelText(/Cómo contactarte/)).toBeNull()
  })

  it("shows the applications only to who published the job", async () => {
    const answer = "/api/v1/me/received-applications/p1/answer"
    const fetchMock = open(
      "/emprendimientos",
      as(
        { ads: [], own: [{ ...job, ...own, applications: 1 }] },
        {
          "GET /api/v1/me/ads/j1/applications": [
            200,
            [
              {
                id: "p1",
                name: "Beto",
                accountId: "c1",
                message: "Tengo experiencia",
                phone: "+573000000001",
                status: "SENT",
                reply: null,
                createdAt: "2026-12-29T15:00:00Z",
              },
            ],
          ],
          [`POST ${answer}`]: [204, null],
        }
      )
    )
    expect(await screen.findByText("1 persona se postuló.")).toBeVisible()
    // People applied to what it said.
    expect(screen.queryByRole("button", { name: "Corregir" })).toBeNull()
    await press("Ver postulaciones")
    expect(
      await screen.findByRole("link", { name: "+573000000001" })
    ).toHaveAttribute("href", "tel:+573000000001")
    await press("No seguir con Beto")
    await press("No seguir")
    await waitFor(() =>
      expect(sent(fetchMock, answer)).toEqual([{ chosen: false, reply: null }])
    )
  })

  it("confirms a business that is still true", async () => {
    const url = "/api/v1/me/ads/b1/confirm"
    const fetchMock = open(
      "/emprendimientos",
      as(
        { own: [{ ...business, ...own, lapsed: true, mayConfirm: true }] },
        { [`POST ${url}`]: [204, null] }
      )
    )
    expect(await screen.findByText(/pasó su plazo/)).toBeVisible()
    await press("Sigue vigente: Tortas de Ana")
    await waitFor(() => expect(sent(fetchMock, url)).toEqual([{ version: 2 }]))
  })

  it("withdraws an application after asking", async () => {
    const url = "/api/v1/me/applications/p1"
    const fetchMock = open(
      "/emprendimientos",
      as(
        {
          applications: [
            {
              id: "p1",
              jobId: "j1",
              title: "Auxiliar de bodega",
              employer: "Ferretería Luz",
              message: "Tengo experiencia",
              sharesPhone: true,
              status: "CHOSEN",
              reply: "Te llamo",
              closed: false,
              createdAt: "2026-12-29T15:00:00Z",
            },
          ],
        },
        { [`DELETE ${url}`]: [204, null] }
      )
    )
    expect(await screen.findByText("Ya te postulaste.")).toBeVisible()
    expect(screen.getByText("Te escribió: Te llamo")).toBeVisible()
    await press("Retirar")
    await press("Sí, retirarla")
    await waitFor(() => expect(sent(fetchMock, url, "DELETE")).toHaveLength(1))
  })

  it("lets those who are not adults look, and nothing else", async () => {
    open("/emprendimientos", as({ need: "ADULT" }))
    expect(await screen.findByText(/es para mayores de edad/)).toBeVisible()
    expect(screen.getByText("Tortas de Ana")).toBeVisible()
    expect(screen.queryByRole("button", { name: /Postularme/ })).toBeNull()
    expect(
      screen.queryByRole("button", { name: "Publicar un anuncio" })
    ).toBeNull()
  })

  it("lets the office publish or refuse, but not what is theirs", async () => {
    const decision = `${desk}/ads/j1/decision`
    const row = { status: "WAITING", applications: 0, own: false, version: 1 }
    const fetchMock = open("/administracion/emprendimientos", {
      ...as({}, {}, { ...pastor, attendsNeeds: true }),
      [`GET ${desk}`]: [
        200,
        [
          { ...row, ad: job },
          { ...row, ad: business, own: true },
        ],
      ],
      [`POST ${decision}`]: [204, null],
    })
    await press("Publicar: Auxiliar de bodega")
    expect(
      screen.queryByRole("button", { name: "Publicar: Tortas de Ana" })
    ).toBeNull()
    await press("No publicar: Auxiliar de bodega")
    await userEvent.type(
      screen.getByLabelText("Por qué no se publica"),
      "Piden dinero"
    )
    await press("No publicar")
    await waitFor(() =>
      expect(sent(fetchMock, decision)).toEqual([
        { version: 1, publish: true, reason: null },
        { version: 1, publish: false, reason: "Piden dinero" },
      ])
    )
  })
})

describe("the assistant", () => {
  const mine = "/api/v1/me/assistant"
  const desk = "/api/v1/admin/assistant"
  const ready = {
    need: null,
    title: "Claude Haiku 5.5",
    company: "Anthropic",
    pausedUntil: null,
    requests: [],
  }
  const as = (
    assistant: object,
    more: Record<string, Reply> = {},
    account: object = { ...visitor, displayName: "Rosa" }
  ) => ({
    "GET /bff/session": session(true),
    "GET /api/v1/me": [200, account] as Reply,
    [`GET ${mine}`]: [200, { ...ready, ...assistant }] as Reply,
    ...more,
  })
  const sent = (
    fetchMock: ReturnType<typeof open>,
    url: string,
    method = "POST"
  ) =>
    fetchMock.mock.calls
      .filter(([to, init]) => to === url && init?.method === method)
      .map(([, init]) => init?.body && JSON.parse(init.body as string))
  const press = async (name: string) =>
    userEvent.click(await screen.findByRole("button", { name }))
  const question = "¿Cuándo hay bautismos?"

  it("asks a person only when who wrote it wants", async () => {
    const fetchMock = open(
      "/asistente",
      as(
        {},
        {
          [`POST ${mine}/questions`]: [
            200,
            { kind: "UNKNOWN", text: "No encontré esto.", source: null },
          ],
          [`POST ${mine}/requests`]: [204, null],
        }
      )
    )
    await userEvent.type(await screen.findByLabelText("Tu pregunta"), question)
    await press("Preguntar")
    expect(await screen.findByText("No encontré esto.")).toBeVisible()
    expect(sent(fetchMock, `${mine}/questions`)).toEqual([{ text: question }])
    expect(sent(fetchMock, `${mine}/requests`)).toEqual([])
    await press("Enviar a una persona de la iglesia")
    expect(await screen.findByText(/^Enviada/)).toBeVisible()
    expect(sent(fetchMock, `${mine}/requests`)).toEqual([{ text: question }])
  })

  it("tells who insisted until when it waits, and hides the form", async () => {
    open("/asistente", as({ pausedUntil: "2026-12-30T20:40:00Z" }))
    expect(
      await screen.findByRole("heading", { name: "El asistente está en pausa" })
    ).toBeVisible()
    expect(screen.getByText(/3:40/)).toBeVisible()
    expect(screen.queryByLabelText("Tu pregunta")).toBeNull()
    expect(screen.getByRole("link", { name: "123" })).toHaveAttribute(
      "href",
      "tel:123"
    )
  })

  it("never offers to send to a person what is about something else", async () => {
    open(
      "/asistente",
      as(
        {},
        {
          [`POST ${mine}/questions`]: [
            200,
            {
              kind: "OUTSIDE",
              text: "Estoy aquí para ayudarte.",
              source: null,
            },
          ],
        }
      )
    )
    await userEvent.type(await screen.findByLabelText("Tu pregunta"), "2+2")
    await press("Preguntar")
    expect(await screen.findByText("Estoy aquí para ayudarte.")).toBeVisible()
    expect(screen.queryByRole("button", { name: /^Enviar a/ })).toBeNull()
  })

  it("leads whoever needs guidance to the pastors", async () => {
    open(
      "/asistente",
      as(
        { need: null },
        {
          [`POST ${mine}/questions`]: [
            200,
            {
              kind: "ADVICE",
              text: "Un pastor puede orientarte.",
              source: null,
            },
          ],
        }
      )
    )
    await userEvent.type(
      await screen.findByLabelText("Tu pregunta"),
      "Necesito un consejo"
    )
    await press("Preguntar")
    expect(
      await screen.findByRole("link", { name: "Escribirle a los pastores" })
    ).toHaveAttribute("href", "/oracion/mias")
  })

  describe("the copy of all the data", () => {
    const backups = "/api/v1/admin/backups"
    const boss = {
      ...visitor,
      displayName: "Kandres",
      communityAccess: false,
      roles: ["SUPER_ADMIN"],
      verifiesPeople: true,
      grantableRoles: [],
      responsibilities: [],
    }
    const later = "2099-01-10T10:00:00Z"
    const none = {
      ready: true,
      codeUntil: null,
      devices: [],
      permitUntil: null,
      request: null,
      nextAt: null,
    }
    const pc = {
      id: "d1",
      name: "PC de la oficina",
      createdAt: "2026-12-30T15:00:00Z",
      usableFrom: "2026-12-30T15:00:00Z",
      lastUsedAt: null,
    }
    const question = {
      challenge: "AQID",
      site: "localhost",
      account: "BAUG",
      handles: ["_-8"],
    }
    class Key {
      rawId = new Uint8Array([255, 239]).buffer
      response: unknown
      constructor(response: unknown) {
        this.response = response
      }
    }
    const bytes = new Uint8Array([1]).buffer
    const asks = (call: unknown[]) =>
      (call[0] as { publicKey: Record<string, unknown> }).publicKey
    const wide = () =>
      vi.stubGlobal("matchMedia", (query: string) => ({
        matches: query.includes("min-width"),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }))
    const lock = (methods: Record<string, unknown>) => {
      vi.stubGlobal("PublicKeyCredential", Key)
      Object.defineProperty(navigator, "credentials", {
        configurable: true,
        value: methods,
      })
    }
    const show = (state: object, replies = {}) =>
      open(
        "/administracion/respaldo",
        as(
          {},
          {
            [`GET ${backups}`]: [200, { ...none, ...state }],
            ...replies,
          },
          boss
        )
      )
    const sent = (fetchMock: ReturnType<typeof open>, path: string) =>
      JSON.parse(
        fetchMock.mock.calls.find(
          ([url, options]) =>
            url === `${backups}/${path}` && options?.method === "POST"
        )?.[1]?.body as string
      )

    it("starts with the code and comes back here", async () => {
      wide()
      lock({})
      show({})
      const go = vi.fn()
      vi.stubGlobal("location", { ...window.location, assign: go })
      await press("Escribir el código")
      expect(go).toHaveBeenCalledWith("/oauth2/authorization/koinonia?mfa")
      expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled()
      vi.unstubAllGlobals()
      window.history.replaceState(null, "", "/inicio")
      returnAfterSignIn()
      expect(window.location.pathname).toBe("/administracion/respaldo")
      window.history.replaceState(null, "", "/inicio")
      returnAfterSignIn()
      expect(window.location.pathname).toBe("/inicio")
    })

    it("adds a device without sending anything of the body", async () => {
      wide()
      const create = vi.fn().mockResolvedValue(
        new Key({
          clientDataJSON: bytes,
          getAuthenticatorData: () => bytes,
          getPublicKey: () => bytes,
          getPublicKeyAlgorithm: () => -7,
        })
      )
      lock({ create })
      const fetchMock = show(
        { codeUntil: later },
        {
          [`POST ${backups}/devices/question`]: [200, question],
          [`POST ${backups}/devices`]: [204, null],
        }
      )
      await userEvent.type(
        await screen.findByLabelText("Nombre del equipo"),
        "PC"
      )
      expect(
        screen.getByRole("button", { name: "Agregar equipo" })
      ).toBeDisabled()
      await userEvent.click(screen.getByLabelText(/Firmé el compromiso/))
      await press("Agregar equipo")
      await waitFor(() =>
        expect(sent(fetchMock, "devices")).toEqual({
          name: "PC",
          signed: true,
          clientData: "AQ",
          deviceData: "AQ",
          publicKey: "AQ",
          algorithm: -7,
        })
      )
      expect(asks(create.mock.calls[0])).toMatchObject({
        rp: { id: "localhost" },
        authenticatorSelection: { userVerification: "required" },
        attestation: "none",
      })
    })

    it("permits it with the device, and says when it was not confirmed", async () => {
      wide()
      const get = vi
        .fn()
        .mockRejectedValueOnce(new DOMException("x", "NotAllowedError"))
        .mockResolvedValue(
          new Key({
            clientDataJSON: bytes,
            authenticatorData: bytes,
            signature: bytes,
          })
        )
      lock({ get })
      const fetchMock = show(
        { codeUntil: later, devices: [pc] },
        {
          [`POST ${backups}/permit/question`]: [200, question],
          [`POST ${backups}/permit`]: [204, null],
        }
      )
      const permit = await screen.findByRole("switch", {
        name: "Permitir la copia",
      })
      await userEvent.click(permit)
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "No se confirmó"
      )
      await userEvent.click(permit)
      await waitFor(() =>
        expect(sent(fetchMock, "permit")).toEqual({
          handle: "_-8",
          clientData: "AQ",
          deviceData: "AQ",
          signature: "AQ",
        })
      )
    })

    it("leaves the file where they choose, and nothing when it fails", async () => {
      wide()
      lock({})
      const write = vi.fn()
      const remove = vi.fn().mockResolvedValue(undefined)
      const picker = vi.fn().mockResolvedValue({
        name: "copia de enero.p7m",
        createWritable: async () => ({ write, close: async () => {} }),
        remove,
      })
      vi.stubGlobal("showSaveFilePicker", picker)
      const first = show(
        { permitUntil: later, devices: [pc] },
        { [`POST ${backups}/copies`]: [200, { file: true }] }
      )
      await press("Continuar")
      expect(
        await screen.findByText("La copia quedó en tu computador.")
      ).toBeVisible()
      expect(write).toHaveBeenCalledOnce()
      expect(sent(first, "copies")).toEqual({ name: "copia de enero.p7m" })
      expect(picker.mock.calls[0][0].suggestedName).toMatch(
        /^koinonia-respaldo-.*\.p7m$/
      )
      cleanup()

      show(
        { permitUntil: later, devices: [pc] },
        {
          [`POST ${backups}/copies`]: [
            503,
            { code: "COPY_UNAVAILABLE", message: "No pudimos hacer la copia." },
          ],
        }
      )
      await press("Continuar")
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "No pudimos hacer la copia."
      )
      expect(remove).toHaveBeenCalledOnce()
      cleanup()

      picker.mockRejectedValueOnce(new DOMException("x", "AbortError"))
      const fetchMock = show({ permitUntil: later, devices: [pc] })
      await press("Continuar")
      expect(
        fetchMock.mock.calls.some(([url]) => url === `${backups}/copies`)
      ).toBe(false)
      expect(screen.queryByRole("alert")).toBeNull()
    })

    it("shows the number that the app has to write", async () => {
      wide()
      lock({})
      const fetchMock = show({}, { [`POST ${backups}/request`]: [200, {}] })
      await press("Confirmar con la app")
      await waitFor(() =>
        expect(
          fetchMock.mock.calls.some(
            ([url, o]) => url === `${backups}/request` && o?.method === "POST"
          )
        ).toBe(true)
      )
      cleanup()
      show(
        { request: { number: "0482", until: later } },
        { [`DELETE ${backups}/request`]: [204, null] }
      )
      expect(await screen.findByText("0482")).toBeVisible()
      expect(
        screen.queryByRole("button", { name: "Escribir el código" })
      ).toBeNull()
      expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled()
      await press("Cancelar")
    })

    it("on a phone sends them to a computer", async () => {
      show({})
      expect(
        await screen.findByText(/se descarga desde un computador/)
      ).toBeVisible()
      expect(screen.queryByRole("button", { name: "Continuar" })).toBeNull()
      expect(
        screen.getByRole("heading", { name: "Cómo usar la copia" })
      ).toBeVisible()
    })

    const history = [
      {
        id: "e1",
        kind: "COPY_MADE",
        at: "2026-12-30T15:00:00Z",
        by: "Kandres",
        code: "0546B2C0",
        device: "PC de la oficina",
        browser: "Chrome 143",
        system: "Linux",
        address: "10.0.0.1",
        copy: {
          name: "copia.p7m",
          size: 104_000,
          digest: "abc123",
          delivered: true,
        },
      },
    ]
    const showHistory = () =>
      open(
        "/administracion/historial-de-respaldos",
        as({}, { [`GET ${backups}/history`]: [200, history] }, boss)
      )

    it("has a table of who copied it and from where", async () => {
      wide()
      showHistory()
      const table = await screen.findByRole("table")
      const row = within(table).getAllByRole("row")[1]
      for (const fact of [
        /30 de diciembre de 2026/,
        /10:00/,
        "Kandres",
        "0546B2C0",
        "PC de la oficina",
        "Chrome 143, Linux",
        "10.0.0.1",
        /copia.p7m, 104/,
        "abc123",
      ])
        expect(row).toHaveTextContent(fact)
      // It is only to look at it.
      expect(within(table).queryByRole("button")).toBeNull()
    })

    it("shows the same on a phone, without a table", async () => {
      showHistory()
      expect(await screen.findByText("Kandres (0546B2C0)")).toBeVisible()
      expect(screen.getByText("abc123")).toBeVisible()
      expect(screen.queryByRole("table")).toBeNull()
    })
  })

  it("erases what reached its time only after two confirmations", async () => {
    const expired = "/api/v1/admin/expired"
    const fetchMock = open(
      "/administracion/borrados",
      as(
        {},
        {
          [`GET ${expired}`]: [
            200,
            {
              due: [
                {
                  kind: "REPORTS",
                  title: "Denuncias cerradas",
                  period: "2 años",
                  amount: 3,
                },
                {
                  kind: "VISITS",
                  title: "Visitas hechas o canceladas",
                  period: "2 años",
                  amount: 0,
                },
              ],
              done: [
                {
                  title: "Invitaciones",
                  amount: 7,
                  at: "2026-12-30T15:00:00Z",
                },
              ],
            },
          ],
          [`POST ${expired}/REPORTS/erasure`]: [204, null],
        },
        boss
      )
    )
    expect(await screen.findByText("Nada por borrar")).toBeVisible()
    expect(screen.getByText("Invitaciones: 7")).toBeVisible()
    await press("Revisar y borrar: Denuncias cerradas")
    const send = screen.getByRole("button", { name: "Borrar para siempre" })
    const amount = screen.getByLabelText(/escribe la cantidad: 3/)
    await userEvent.type(amount, "3")
    expect(send).toBeDisabled()
    await userEvent.click(screen.getByRole("checkbox"))
    await userEvent.type(amount, "0")
    expect(send).toBeDisabled()
    await userEvent.clear(amount)
    await userEvent.type(amount, "3")
    await userEvent.click(send)
    await waitFor(() => expect(amount).not.toBeInTheDocument())
    const post = fetchMock.mock.calls.find(([, o]) => o?.method === "POST")
    expect(post?.[1]?.body).toBe('{"amount":3,"accepted":true}')
  })

  describe("the trials", () => {
    const path = "/administracion/asistente/pruebas"
    const trial = {
      id: "t1",
      startedAt: "2026-12-31T15:00:00Z",
      endedAt: null,
      totals: [
        { what: "ASKED", amount: 2 },
        { what: "KNOWN", amount: 1 },
        { what: "COMPANY", amount: 1 },
        { what: "COMPANY_TIME", amount: 600 },
      ],
      cost: 0.0002,
      reviewed: 1,
      wrong: 1,
    }
    const turn = {
      id: "q1",
      askedAt: "2026-12-31T15:00:00Z",
      question: "¿Cómo pido oración?",
      kind: "ANSWERED",
      answer: "Abre «Oración».",
      source: "Manual",
      counted: ["ASKED", "COMPANY"],
      companyMillis: 600,
      model: "DEEPSEEK_FLASH",
      cost: 0.0002,
      review: "PENDING",
      note: null,
    }
    const other = {
      ...turn,
      id: "q2",
      question: "¿A qué hora es el culto?",
      counted: ["ASKED", "KNOWN"],
      companyMillis: 0,
      model: null,
      cost: 0,
      review: "WRONG",
      note: "Falta la dirección",
    }

    it("are listed apart, each with its own totals", async () => {
      const fetchMock = open(
        path,
        as(
          {},
          {
            [`GET ${desk}/trials`]: [200, [trial]],
            [`POST ${desk}/trials/closure`]: [204, null],
          },
          boss
        )
      )
      expect(await screen.findByText(/^2 preguntas, /)).toHaveTextContent(
        "1 por corregir"
      )
      await press("Empezar otra prueba")
      await waitFor(() =>
        expect(fetchMock.mock.calls.map(([url]) => url)).toContain(
          `${desk}/trials/closure`
        )
      )
    })

    it("are corrected one by one", async () => {
      const fetchMock = open(
        `${path}/t1`,
        as(
          {},
          {
            [`GET ${desk}/trials/t1`]: [200, { trial, turns: [turn, other] }],
            [`PUT ${desk}/trials/turns/q1`]: [204, null],
            [`PUT ${desk}/trials/turns/q2`]: [204, null],
            [`DELETE ${desk}/trials/t1`]: [204, null],
            [`GET ${desk}/trials`]: [200, []],
          },
          boss
        )
      )
      expect(await screen.findByText(turn.question)).toBeVisible()
      expect(screen.getByText(/Respondida con la IA: 0,6 s/)).toBeVisible()
      expect(screen.getByText("Falta la dirección")).toBeVisible()
      await userEvent.selectOptions(
        screen.getByLabelText("Mostrar"),
        "Llegaron a la IA"
      )
      expect(screen.queryByText(other.question)).toBeNull()
      const sent = () =>
        fetchMock.mock.calls
          .filter(([, o]) => o?.method === "PUT")
          .map(([, o]) => o?.body)
      await press("Correcta")
      await waitFor(() =>
        expect(sent()).toEqual(['{"review":"GOOD","note":null}'])
      )
      await userEvent.selectOptions(
        screen.getByLabelText("Mostrar"),
        "Por corregir"
      )
      expect(
        screen.getByRole("button", { name: "Por corregir" })
      ).toHaveAttribute("aria-pressed", "true")
      await press("Editar la corrección")
      const note = screen.getByLabelText("¿Qué debía responder?")
      await userEvent.clear(note)
      await userEvent.type(note, "Otra cosa")
      await press("Guardar corrección")
      await waitFor(() =>
        expect(sent()[1]).toBe('{"review":"WRONG","note":"Otra cosa"}')
      )
      await press("Borrar esta prueba")
      await press("Borrar")
      expect(await screen.findByText(/Todavía no hay pruebas/)).toBeVisible()
    })

    it("are only for the super administrator", async () => {
      open(path, as({ displayName: "Ana" }))
      expect(
        await screen.findByText(/Solo el superadministrador ve sus pruebas/)
      ).toBeVisible()
    })
  })

  it("starts its totals from zero after asking", async () => {
    const fetchMock = open(
      "/administracion/asistente",
      as(
        {},
        {
          [`GET ${desk}`]: [
            200,
            { ...panel, countedSince: new Date().toISOString() },
          ],
          [`POST ${desk}/totals/restart`]: [204, null],
        },
        boss
      )
    )
    expect(await screen.findByText(/^preguntas desde el/)).toBeVisible()
    await press("Poner en ceros")
    const dialog = within(screen.getByRole("alertdialog"))
    await userEvent.click(
      dialog.getByRole("button", { name: "Poner en ceros" })
    )
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(fetchMock.mock.calls.some(([, o]) => o?.method === "POST")).toBe(
      true
    )
  })

  it("shows how it is protected without saying who asked", async () => {
    open(
      "/administracion/asistente",
      as({}, { [`GET ${desk}`]: [200, { ...panel, level: "ECONOMY" }] }, boss)
    )
    const value = async (name: string) =>
      (await screen.findByText(name)).nextElementSibling?.textContent
    expect(await value("Rechazadas antes de la IA")).toBe("17")
    expect(await value("Intentos de manipularlo")).toBe("4")
    expect(await value("Tiempo promedio de la IA")).toBe("1,2 s")
    expect(screen.getByText(/^Modo de ahorro/)).toBeVisible()
  })

  it("reads the panel again without losing what is being written", async () => {
    const reply: Reply = [200, { ...panel }]
    const fetchMock = open(
      "/administracion/asistente",
      as({}, { [`GET ${desk}`]: reply }, boss)
    )
    const most = await screen.findByLabelText("Tope del mes, en dólares")
    await userEvent.clear(most)
    await userEvent.type(most, "7")
    expect(screen.getByText(/se actualizan solos. Última vez/)).toBeVisible()
    reply[1] = {
      ...panel,
      totals: [{ day: "2026-12-30", what: "PROMPT_INJECTION", amount: 9 }],
    }
    await press("Actualizar")
    await waitFor(() =>
      expect(
        screen.getByText("Intentos de manipularlo").nextElementSibling
      ).toHaveTextContent("9")
    )
    expect(most).toHaveValue(7)
    expect(sent(fetchMock, desk, "GET")).toHaveLength(2)
  })

  it("offers the emergency number to who is in danger", async () => {
    open(
      "/asistente",
      as(
        {},
        {
          [`POST ${mine}/questions`]: [
            200,
            { kind: "DANGER", text: "Llama ya al 123.", source: null },
          ],
        }
      )
    )
    await userEvent.type(
      await screen.findByLabelText("Tu pregunta"),
      "ya no quiero vivir"
    )
    await press("Preguntar")
    expect(
      await screen.findByRole("link", { name: "Llamar al 123" })
    ).toHaveAttribute("href", "tel:123")
    expect(screen.queryByRole("button", { name: /^Enviar a/ })).toBeNull()
  })

  it("says which company reads the question before the first one", async () => {
    const url = "/api/v1/me/privacy/ASSISTANT"
    const privacy = { policyVersion: 3, choices: [], history: [] }
    const fetchMock = open(
      "/asistente",
      as(
        { need: "CONSENT" },
        {
          "GET /api/v1/me/privacy": [200, privacy],
          [`PUT ${url}`]: [200, privacy],
        }
      )
    )
    expect(await screen.findByText(/un programa de Anthropic/)).toBeVisible()
    expect(screen.queryByLabelText("Tu pregunta")).toBeNull()
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Activar el asistente" })
      ).toBeEnabled()
    )
    await press("Activar el asistente")
    await waitFor(() =>
      expect(sent(fetchMock, url, "PUT")).toEqual([
        { granted: true, policyVersion: 3 },
      ])
    )
  })

  it("shows the manual while it is closed, and what a person answered", async () => {
    open(
      "/asistente",
      as({
        need: "CLOSED",
        requests: [
          {
            id: "q1",
            text: question,
            answer: "En marzo",
            createdAt: "2026-12-29T15:00:00Z",
          },
        ],
      })
    )
    expect(
      await screen.findByRole("link", { name: "Abrir el manual" })
    ).toBeVisible()
    expect(screen.getByText("En marzo")).toBeVisible()
  })

  it("lets the office answer", async () => {
    const url = `${desk}/requests/q1/answer`
    const fetchMock = open(
      "/administracion/preguntas",
      as(
        {},
        {
          [`GET ${desk}/requests`]: [
            200,
            [
              {
                id: "q1",
                name: "Rosa",
                text: question,
                answer: null,
                createdAt: "2026-12-29T15:00:00Z",
                version: 1,
              },
            ],
          ],
          [`POST ${url}`]: [204, null],
        },
        { ...pastor, attendsNeeds: true }
      )
    )
    await userEvent.type(
      await screen.findByLabelText("Tu respuesta"),
      "En marzo"
    )
    await press("Responder")
    await waitFor(() =>
      expect(sent(fetchMock, url)).toEqual([{ answer: "En marzo", version: 1 }])
    )
  })

  const panel = {
    open: false,
    model: "CLAUDE_HAIKU",
    dollars: 10,
    testing: true,
    version: 4,
    policyReady: true,
    spent: 2.5,
    today: 0.01,
    level: "NORMAL",
    totals: [
      { day: "2026-12-29", what: "ASKED", amount: 90 },
      { day: "2026-12-29", what: "KNOWN", amount: 61 },
      { day: "2026-12-29", what: "COMPANY", amount: 8 },
      { day: "2026-12-29", what: "COMPANY_TIME", amount: 9600 },
      { day: "2026-12-29", what: "OUT_OF_SCOPE", amount: 13 },
      { day: "2026-12-28", what: "PROMPT_INJECTION", amount: 4 },
    ],
    options: [
      {
        model: "CLAUDE_HAIKU",
        company: "Anthropic",
        title: "Claude Haiku 5.5",
        ready: true,
        balance: null,
        keyEnding: "abcd",
        keySince: "2026-12-29T15:00:00Z",
      },
      {
        model: "DEEPSEEK_FLASH",
        company: "DeepSeek",
        title: "DeepSeek Flash",
        ready: false,
        balance: null,
        keyEnding: null,
        keySince: null,
      },
    ],
    days: [
      {
        day: "2026-12-29",
        model: "CLAUDE_HAIKU",
        questions: 7,
        useless: 1,
        read: 1,
        written: 1,
        cost: 0.0123,
      },
    ],
  }
  const boss = { ...pastor, roles: ["SUPER_ADMIN"], attendsNeeds: false }

  it("lets the super administrator choose, open and see the spend", async () => {
    const fetchMock = open(
      "/administracion/asistente",
      as(
        {},
        { [`GET ${desk}`]: [200, panel], [`PUT ${desk}`]: [204, null] },
        boss
      )
    )
    expect(await screen.findByText(/^25 % del tope/)).toBeVisible()
    expect(screen.getByRole("cell", { name: "7" })).toBeVisible()
    await userEvent.click(screen.getByRole("radio", { name: /DeepSeek/ }))
    expect(
      screen.getByRole("switch", { name: "Abierto a la comunidad" })
    ).toBeDisabled()
    expect(screen.getByText(/Falta la clave de DeepSeek/)).toBeVisible()
    await userEvent.click(screen.getByRole("radio", { name: /Claude/ }))
    await userEvent.click(
      screen.getByRole("switch", { name: "Abierto a la comunidad" })
    )
    const testing = screen.getByRole("switch", { name: "Modo de prueba" })
    expect(testing).toBeChecked()
    await userEvent.click(testing)
    expect(screen.getByText(/^Te aplican los mismos límites/)).toBeVisible()
    await press("Guardar cambios")
    await waitFor(() =>
      expect(sent(fetchMock, desk, "PUT")).toEqual([
        {
          open: true,
          model: "CLAUDE_HAIKU",
          dollars: 10,
          testing: false,
          version: 4,
        },
      ])
    )
  })

  it("puts and removes a key without showing it", async () => {
    const fetchMock = open(
      "/administracion/asistente",
      as(
        {},
        {
          [`GET ${desk}`]: [200, panel],
          [`PUT ${desk}/key`]: [204, null],
          [`POST ${desk}/key/removal`]: [204, null],
        },
        boss
      )
    )
    expect(
      await screen.findByText(/^Termina en abcd. Puesta el 29 de diciembre/)
    ).toBeVisible()
    await press("Poner clave de DeepSeek")
    const field = screen.getByLabelText("Clave de DeepSeek")
    expect(field).toHaveAttribute("type", "password")
    await userEvent.type(field, " clave-de-prueba-inventada ")
    await press("Guardar clave")
    await waitFor(() =>
      expect(sent(fetchMock, `${desk}/key`, "PUT")).toEqual([
        { model: "DEEPSEEK_FLASH", key: "clave-de-prueba-inventada" },
      ])
    )
    await waitFor(() =>
      expect(screen.queryByLabelText("Clave de DeepSeek")).toBeNull()
    )
    await press("Quitar clave")
    await press("Sí, quitarla")
    await waitFor(() =>
      expect(sent(fetchMock, `${desk}/key/removal`)).toEqual([
        { model: "CLAUDE_HAIKU" },
      ])
    )
  })

  it("asks the balance of any company with a key", async () => {
    const both = {
      ...panel,
      options: panel.options.map((each) => ({ ...each, ready: true })),
    }
    open(
      "/administracion/asistente",
      as(
        {},
        {
          [`GET ${desk}`]: [200, both],
          [`GET ${desk}/balance?model=DEEPSEEK_FLASH`]: [
            200,
            { balance: "1.19 USD" },
          ],
          [`GET ${desk}/balance?model=CLAUDE_HAIKU`]: [200, { balance: null }],
        },
        boss
      )
    )
    await press("Ver saldo de DeepSeek")
    expect(await screen.findByText(/^Saldo: 1.19 USD, a las/)).toBeVisible()
    await press("Ver saldo de Anthropic")
    expect(await screen.findByText(/no informa el saldo/)).toBeVisible()
  })

  it("shows what each model used this month", async () => {
    const day = { ...panel.days[0], day: today(), read: 9000, written: 500 }
    open(
      "/administracion/asistente",
      as({}, { [`GET ${desk}`]: [200, { ...panel, days: [day] }] }, boss)
    )
    expect(
      await screen.findByRole("img", {
        name: /^Tokens de Claude Haiku 5.5 por día: 9.500 este mes/,
      })
    ).toBeVisible()
    expect(screen.getByText("9.000 leídos y 500 escritos")).toBeVisible()
    expect(screen.getByText("Sin preguntas este mes.")).toBeVisible()
  })

  it("shows the spend to nobody else", async () => {
    const fetchMock = open("/administracion/asistente", as({}, {}, pastor))
    expect(
      await screen.findByText(/Solo el superadministrador maneja/)
    ).toBeVisible()
    expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain(desk)
  })
})
