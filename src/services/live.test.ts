import { describe, expect, it, vi } from "vitest"
import { ApiError } from "../types"
import { createLiveService } from "./live"

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

const serviceWith = (response: Response | Error) => {
  const fetchImpl = vi.fn(async () => {
    if (response instanceof Error) throw response
    return response
  })
  const service = createLiveService({ baseUrl: "https://api.example/", slug: "bpw-2026-upgrade", fetchImpl })
  return { service, fetchImpl }
}

const failure = async (promise: Promise<unknown>): Promise<ApiError> => {
  try {
    await promise
  } catch (error) {
    if (error instanceof ApiError) return error
    throw error
  }
  throw new Error("expected a failure")
}

describe("createLiveService", () => {
  it("calls the quiz routes with the bearer token", async () => {
    const { service, fetchImpl } = serviceWith(json(200, { email: "a@b.co", eventName: "x", salesOpen: true, tickets: [] }))
    await service.getUpgrades("tok")
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe("https://api.example/api/v1/quizzes/bpw-2026-upgrade/upgrades")
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer tok")
  })

  it("sends only the ticket and offer, never a price", async () => {
    const { service, fetchImpl } = serviceWith(json(201, { requestId: "r", statusToken: "s", checkoutUrl: "https://shop/x" }))
    const request = await service.startCheckout("tok", "t1", "o1")
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(String(init.body))).toEqual({ ticketId: "t1", offerId: "o1" })
    expect(request.testMode).toBe(false)
    expect(request.createdAt).toBeTruthy()
  })

  it("treats a missing checkout address as test mode", async () => {
    const { service } = serviceWith(json(201, { requestId: "r", statusToken: "s", testMode: true }))
    const { testMode, checkoutUrl } = await service.startCheckout("tok", "t1", "o1")
    expect(testMode).toBe(true)
    expect(checkoutUrl).toBeNull()
  })

  it("keeps the request details on 409 upgrade_in_progress", async () => {
    const { service } = serviceWith(json(409, { error: "upgrade_in_progress", requestId: "r1", statusToken: "s1" }))
    const error = await failure(service.startCheckout("tok", "t1", "o1"))
    expect(error.code).toBe("upgrade_in_progress")
    expect(error.requestId).toBe("r1")
    expect(error.statusToken).toBe("s1")
  })

  it.each([
    [401, {}, "unauthorized"],
    [403, { error: "not_your_ticket" }, "not_your_ticket"],
    [409, { error: "not_eligible", reason: "CHECKED_IN" }, "not_eligible"],
    [423, { error: "upgrades_closed" }, "upgrades_closed"],
    [429, {}, "rate_limited"],
    [503, { error: "ticketing_unavailable" }, "ticketing_unavailable"],
    [500, {}, "network"],
  ])("maps HTTP %i to %s", async (status, body, code) => {
    const { service } = serviceWith(json(status, body))
    const error = await failure(service.getUpgrades("tok"))
    expect(error.code).toBe(code)
  })

  it("turns a network failure into a reach error", async () => {
    const { service } = serviceWith(new TypeError("offline"))
    const error = await failure(service.requestOtp("a@b.co"))
    expect(error.code).toBe("network")
  })

  it("encodes the status path and token", async () => {
    const { service, fetchImpl } = serviceWith(json(200, { status: "PAID" }))
    await service.getStatus("r/1", "st 1")
    const [url] = fetchImpl.mock.calls[0] as unknown as [string]
    expect(url).toBe("https://api.example/api/v1/quizzes/bpw-2026-upgrade/upgrades/status/r%2F1?t=st%201")
  })
})
