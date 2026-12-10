import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ApiError } from "../types"

const load = async () => {
  vi.resetModules()
  const { sampleApi } = await import("./sample")
  return sampleApi
}

const isApiError = (error: unknown): error is ApiError => error instanceof Error && error.name === "ApiError"

const failure = async (promise: Promise<unknown>): Promise<ApiError> => {
  try {
    await promise
  } catch (error) {
    if (isApiError(error)) return error
    throw error
  }
  throw new Error("expected a failure")
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe("sample sign-in", () => {
  it("accepts only 000000 and keeps a dotted email intact", async () => {
    const api = await load()
    const invalid = await failure(api.verifyOtp("pay@test.com", "123456"))
    expect(invalid.code).toBe("invalid_code")
    const session = await api.verifyOtp("pay@test.com", "000000")
    const { email } = await api.getUpgrades(session.accessToken)
    expect(email).toBe("pay@test.com")
  })

  it("rate limits the sixth call in 15 minutes", async () => {
    const api = await load()
    for (let i = 0; i < 5; i += 1) await api.requestOtp("holder@test.com")
    const limited = await failure(api.requestOtp("holder@test.com"))
    expect(limited.code).toBe("rate_limited")
  })

  it("rejects an expired session", async () => {
    const api = await load()
    const session = await api.verifyOtp("holder@test.com", "000000")
    vi.advanceTimersByTime(31 * 60 * 1000)
    const expired = await failure(api.getUpgrades(session.accessToken))
    expect(expired.code).toBe("unauthorized")
  })
})

describe("sample checkout", () => {
  it("runs test mode from paid to applied every 4 seconds", async () => {
    const api = await load()
    const session = await api.verifyOtp("holder@test.com", "000000")
    const [ticket] = (await api.getUpgrades(session.accessToken)).tickets
    if (ticket.upgrade.state !== "AVAILABLE") throw new Error("expected an offer")
    const request = await api.startCheckout(session.accessToken, ticket.ticketId, ticket.upgrade.offerId)
    expect(request.testMode).toBe(true)
    const seen = []
    for (let i = 0; i < 3; i += 1) {
      seen.push((await api.getStatus(request.requestId, request.statusToken)).status)
      vi.advanceTimersByTime(4_000)
    }
    expect(seen).toEqual(["PAID", "APPLYING", "APPLIED"])
  })

  it("returns the same open checkout on a second click", async () => {
    const api = await load()
    const session = await api.verifyOtp("pay@test.com", "000000")
    const [ticket] = (await api.getUpgrades(session.accessToken)).tickets
    if (ticket.upgrade.state !== "AVAILABLE") throw new Error("expected an offer")
    const first = await api.startCheckout(session.accessToken, ticket.ticketId, ticket.upgrade.offerId)
    const second = await failure(api.startCheckout(session.accessToken, ticket.ticketId, ticket.upgrade.offerId))
    expect(second.code).toBe("upgrade_in_progress")
    expect(second.requestId).toBe(first.requestId)
  })

  it("hides that a request exists when the token is wrong", async () => {
    const api = await load()
    const missing = await failure(api.getStatus("prog-1", "wrong"))
    expect(missing.code).toBe("not_found")
  })

  it("survives a reload through local storage", async () => {
    const first = await load()
    const session = await first.verifyOtp("pay@test.com", "000000")
    const [ticket] = (await first.getUpgrades(session.accessToken)).tickets
    if (ticket.upgrade.state !== "AVAILABLE") throw new Error("expected an offer")
    const request = await first.startCheckout(session.accessToken, ticket.ticketId, ticket.upgrade.offerId)
    const second = await load()
    const { status } = await second.getStatus(request.requestId, request.statusToken)
    expect(status).toBe("CHECKOUT_CREATED")
  })
})
