import { describe, expect, it } from "vitest"
import {
  ApiError,
  asErrorCode,
  codeFromStatus,
  confirmNote,
  formatDollars,
  holderLine,
  holderName,
  messageFor,
  replaceTyped,
  resolveSource,
  secondsLeft,
  sortTickets,
  statusView,
  unavailableLine,
  type Ticket,
} from "./types"

const held: Ticket = {
  ticketId: "1",
  ticketType: "General",
  relation: "BUYER",
  holder: { displayName: "Maria G.", isYou: false },
  upgrade: {
    state: "AVAILABLE",
    offerId: "offer",
    toTicketType: "Platinum",
    priceCents: 69700,
    currency: "USD",
  },
}

describe("resolveSource", () => {
  it("prefers an explicit setting", () => {
    expect(resolveSource("sample", "https://api.example")).toBe("sample")
    expect(resolveSource("live", "")).toBe("live")
  })

  it("falls back on whether a base URL is set", () => {
    expect(resolveSource(undefined, "")).toBe("sample")
    expect(resolveSource(undefined, "https://api.example")).toBe("live")
  })
})

describe("copy helpers", () => {
  it("drops cents on whole dollars", () => {
    expect(formatDollars(69700)).toBe("$697")
    expect(formatDollars(49750)).toBe("$497.50")
  })

  it("names the holder", () => {
    expect(holderLine(held)).toBe("Held by Maria G.")
    expect(confirmNote(held)).toMatch(/Maria G\. will hold/)
    expect(unavailableLine("TOP_TIER")).toBe("Already Platinum — nothing to upgrade")
  })

  it("never labels a paid problem as failed", () => {
    const view = statusView({
      status: "FAILED",
      testMode: false,
      popupBlocked: false,
      stalled: false,
      hasCheckoutUrl: false,
    })
    expect(view).toBe("staff")
    expect(messageFor(new ApiError("invalid_code", "nope"))).toBe("That code is wrong or has expired.")
  })
})

describe("statusView", () => {
  const base = { testMode: false, popupBlocked: false, stalled: false, hasCheckoutUrl: true }

  it.each([
    ["CHECKOUT_CREATED", "waiting"],
    ["PAID", "paid"],
    ["APPLYING", "paid"],
    ["ORDER_CREATED", "paid"],
    ["APPLIED", "done"],
    ["FAILED", "staff"],
    ["REFUND_NEEDED", "staff"],
    ["EXPIRED", "expired"],
    ["REVERSING", "undone"],
    ["REVERSED", "undone"],
  ] as const)("shows %s as %s", (status, view) => {
    expect(statusView({ ...base, status })).toBe(view)
  })

  it("covers the states before the first answer", () => {
    expect(statusView({ ...base, status: null })).toBe("waiting")
    expect(statusView({ ...base, status: null, hasCheckoutUrl: false })).toBe("loading")
    expect(statusView({ ...base, status: null, testMode: true })).toBe("paid")
    expect(statusView({ ...base, status: "CHECKOUT_CREATED", popupBlocked: true })).toBe("popup")
    expect(statusView({ ...base, status: "CHECKOUT_CREATED", stalled: true })).toBe("still")
  })

  it("never shows still waiting once payment is in", () => {
    expect(statusView({ ...base, status: "PAID", stalled: true })).toBe("paid")
  })
})

describe("ticket helpers", () => {
  const unavailable: Ticket = { ...held, ticketId: "2", upgrade: { state: "UNAVAILABLE", reason: "CHECKED_IN" } }
  const progress: Ticket = { ...held, ticketId: "3", upgrade: { state: "IN_PROGRESS", requestId: "r", statusToken: "s" } }

  it("sorts available first and keeps server order within a state", () => {
    const sorted = sortTickets({ tickets: [unavailable, progress, held] })
    expect(sorted.tickets.map(({ ticketId }) => ticketId)).toEqual(["1", "3", "2"])
  })

  it("names the holder for the confirm row", () => {
    expect(holderName(held)).toBe("Maria G.")
    expect(holderName({ ...held, holder: null })).toBe("Not assigned yet")
    expect(holderName({ ...held, holder: { displayName: "Raj P.", isYou: true } })).toBe("You")
  })

  it("keeps a buyer's unassigned ticket unassigned", () => {
    expect(confirmNote({ ...held, holder: null })).toMatch(/stays unassigned/)
    expect(confirmNote({ ...held, holder: { displayName: "Raj P.", isYou: true } })).toBeNull()
  })
})

describe("code entry helpers", () => {
  it("replaces a digit typed over an existing one", () => {
    expect(replaceTyped("10", "1")).toBe("0")
    expect(replaceTyped("01", "1")).toBe("0")
    expect(replaceTyped("7", "")).toBe("7")
    expect(replaceTyped("123456", "")).toBe("123456")
  })

  it("counts the resend wait down to zero", () => {
    expect(secondsLeft(0, 0)).toBe(60)
    expect(secondsLeft(0, 59_500)).toBe(1)
    expect(secondsLeft(0, 90_000)).toBe(0)
  })

  it("maps unknown error codes to the HTTP fallback", () => {
    expect(asErrorCode("upgrade_in_progress", "network")).toBe("upgrade_in_progress")
    expect(asErrorCode("surprise", codeFromStatus(423))).toBe("upgrades_closed")
  })
})
