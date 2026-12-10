import { beforeEach, describe, expect, it } from "vitest"
import type { OpenRequest, Session } from "../types"
import {
  blankRequest,
  clearRequest,
  loadRequest,
  loadSession,
  readStatusLink,
  saveRequest,
  saveSession,
} from "./storage"

const session = (expiresAt: number): Session => ({ accessToken: "secret-token", email: "a@b.co", expiresAt })

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe("session storage", () => {
  it("keeps the sign-in in session storage only", () => {
    saveSession(session(Date.now() + 60_000))
    expect(loadSession()?.email).toBe("a@b.co")
    expect(JSON.stringify({ ...localStorage })).not.toContain("secret-token")
  })

  it("drops an expired sign-in", () => {
    saveSession(session(Date.now() - 1))
    expect(loadSession()).toBeNull()
    expect(sessionStorage.length).toBe(0)
  })

  it("drops a corrupt sign-in", () => {
    sessionStorage.setItem("bpw-upgrades.session", "{not json")
    expect(loadSession()).toBeNull()
  })
})

describe("open request storage", () => {
  it("round trips and clears the open request", () => {
    const request: OpenRequest = { ...blankRequest("r1", "s1"), fromTicketType: "General" }
    saveRequest(request)
    expect(loadRequest()).toEqual(request)
    clearRequest()
    expect(loadRequest()).toBeNull()
  })
})

describe("readStatusLink", () => {
  it("reads r and t from the address", () => {
    expect(readStatusLink("?r=abc&t=st_1")).toEqual({ requestId: "abc", statusToken: "st_1" })
    expect(readStatusLink("?r=abc")).toBeNull()
  })
})
