import { request } from "@/lib/api"
import type { Role } from "@/lib/roles"

export type Session = {
  authenticated: boolean
  /** The one this person signs in with. */
  email?: string | null
  csrfParameter: string
  csrfToken: string
  /** The provider has no page to set up the authenticator app. */
  secondFactorHere?: boolean
}

export type Account = {
  displayName: string | null
  /** Tells apart people with the same name. */
  code: string
  verification: "NOT_STARTED" | "PENDING" | "VERIFIED" | "REJECTED" | "REVOKED"
  communityAccess: boolean
  roles: Role[]
  /** Roles this person may give or remove; empty for most people. */
  grantableRoles: Role[]
  /** May invite people and verify them. */
  verifiesPeople: boolean
  /** May suspend accounts and see why they are suspended. */
  suspendsPeople: boolean
  /** May delete accounts. */
  closesAccounts: boolean
  /** May read and attend what people report. */
  attendsReports: boolean
  /** Reads the prayer requests before the community does. */
  reviewsPrayers: boolean
  approvesGroups: boolean
  /** Sees how many people wait for a group, in their sector or in all the city. */
  seesCoverage: boolean
  seesDistribution: boolean
  seesWholeCity: boolean
  /** Leads a ministry, or is a pastor. */
  organizesService: boolean
  /** Says who may do delicate tasks. */
  clearsVolunteers: boolean
  /** Accompanies who is new in the church. */
  welcomesPeople: boolean
  /** Arranges the visits to who needs help at home. */
  caresAtHome: boolean
  /** Whether they decide who receives what others give. */
  attendsNeeds: boolean
  /** Groups, ministries and sectors this person leads. */
  responsibilities: { role: Role; scopeId: string; scopeName: string }[]
  /** Some roles wait until this person signs in with a second factor. */
  editsAgenda: boolean
  editsChurch: boolean
  writesWelcome: boolean
  approvesWelcome: boolean
  secondFactorNeeded: boolean
}

export const fetchSession = () => request<Session>("/bff/session")
export const fetchAccount = () => request<Account>("/api/v1/me")

/** To set up the authenticator app, for a provider that does not do it. */
export function goToAuthenticatorApp() {
  window.location.assign("/segundo-factor")
}

const RETURNING = "koinonia-returning"

/**
 * The provider asks for the second factor, or helps to set it up.
 *
 * @param back page of the office to return to; the start page without it
 */
export function goToSecondFactor(back?: "/administracion/respaldo") {
  if (back) window.sessionStorage.setItem(RETURNING, back)
  window.location.assign("/oauth2/authorization/koinonia?mfa")
}

export function goToSignIn() {
  window.location.assign("/oauth2/authorization/koinonia")
}

/** A real form post: the browser must follow the provider's own sign out page. */
export async function signOut() {
  const session = await fetchSession()
  const form = document.createElement("form")
  form.method = "post"
  form.action = "/logout"
  const token = document.createElement("input")
  token.type = "hidden"
  token.name = session.csrfParameter
  token.value = session.csrfToken
  form.append(token)
  document.body.append(form)
  form.submit()
}

/** Signing in always ends in the start page: from there, to where they were. */
export function returnAfterSignIn() {
  const back = window.sessionStorage.getItem(RETURNING)
  window.sessionStorage.removeItem(RETURNING)
  if (back === "/administracion/respaldo" && location.pathname === "/inicio")
    window.history.replaceState(null, "", back)
}

const CHANGING = "koinonia-changing-password"

/**
 * Closes every session. The browser goes through the provider, which forgets
 * who was here, and comes back to {@link resumePasswordChange}.
 */
export async function changePassword() {
  const { address } = await request<{ address: string }>("/bff/password", {
    method: "POST",
  })
  window.sessionStorage.setItem(CHANGING, "yes")
  window.location.assign(address)
}

/** Whether this page is only on the way to the one that changes the password. */
export function resumePasswordChange() {
  if (window.sessionStorage.getItem(CHANGING) === null) return false
  // Once: going back must not start it again.
  window.sessionStorage.removeItem(CHANGING)
  window.location.replace("/oauth2/authorization/koinonia?password")
  return true
}
