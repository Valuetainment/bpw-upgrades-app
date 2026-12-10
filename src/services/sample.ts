import { eventName } from "../config"
import { ApiError, type OpenRequest, type Session, type StatusResponse, type Ticket, type TicketUpgrade, type UpgradesResponse, type UpgradeStatus } from "../types"

export const GENERAL_OFFER = "b08cea96-general"
export const GOLD_OFFER = "b08cea96-gold"
const GENERAL_PRICE = 69700
const GOLD_PRICE = 49700
const SESSION_TTL_MS = 30 * 60 * 1000
const LIMIT_WINDOW_MS = 15 * 60 * 1000
const LIMIT_MAX = 5

export const SAMPLE_INBOXES: { email: string; detail: string }[] = [
  { email: "holder@test.com", detail: "Your General ticket. Test mode, then Done." },
  { email: "buyer@test.com", detail: "The six-ticket list from the prototype." },
  { email: "progress@test.com", detail: "An upgrade already in progress." },
  { email: "closed@test.com", detail: "Upgrades closed." },
  { email: "none@test.com", detail: "No tickets." },
  { email: "down@test.com", detail: "Ticket system unavailable after sign-in." },
  { email: "pay@test.com", detail: "Opens a local stand-in tab, then Waiting." },
  { email: "fail@test.com", detail: "Staff are finishing the upgrade." },
  { email: "expire@test.com", detail: "Checkout expired." },
  { email: "undo@test.com", detail: "The team undid the upgrade." },
  { email: "stuck@test.com", detail: "Still waiting for payment." },
  { email: "vip@test.com", detail: "No upgrade for this tier." },
]

type RequestMode = "progress" | "applying" | "fail" | "expire" | "undo" | "stuck" | "hold"

type SampleRequest = OpenRequest & {
  email: string
  ticketId: string
  mode: RequestMode
  createdAtMs: number
}

const STORE_KEY = "bpw-upgrades.sample-store"
const TOKEN_PREFIX = "sample"

type SampleStore = {
  requests: SampleRequest[]
  applied: string[]
}

const attempts: number[] = []
const requests = new Map<string, SampleRequest>()
const openByTicket = new Map<string, string>()
const appliedTickets = new Set<string>()

const readStore = (): SampleStore => {
  const empty: SampleStore = { requests: [], applied: [] }
  if (typeof localStorage === "undefined") return empty
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return empty
    const { requests: saved = [], applied = [] } = JSON.parse(raw) as Partial<SampleStore>
    return { requests: saved, applied }
  } catch {
    return empty
  }
}

const writeStore = () => {
  if (typeof localStorage === "undefined") return
  const store: SampleStore = { requests: [...requests.values()], applied: [...appliedTickets] }
  localStorage.setItem(STORE_KEY, JSON.stringify(store))
}

const available = (offerId: string, priceCents: number): TicketUpgrade => {
  return {
    state: "AVAILABLE",
    offerId,
    toTicketType: "Platinum",
    priceCents,
    currency: "USD",
  }
}

const ticket = (
  ticketId: string,
  ticketType: string,
  relation: Ticket["relation"],
  holder: Ticket["holder"],
  upgrade: TicketUpgrade,
): Ticket => {
  return { ticketId, ticketType, relation, holder, upgrade }
}

export const prototypeTickets = (): Ticket[] => {
  return [
    ticket("t-maria", "General", "BUYER", { displayName: "Maria G.", isYou: false }, available(GENERAL_OFFER, GENERAL_PRICE)),
    ticket("t-open", "General", "BUYER", null, available(GENERAL_OFFER, GENERAL_PRICE)),
    ticket("t-gold", "Gold", "BOTH", { displayName: "Raj P.", isYou: true }, available(GOLD_OFFER, GOLD_PRICE)),
    ticket("t-lee", "General", "BUYER", { displayName: "Lee K.", isYou: false }, {
      state: "IN_PROGRESS",
      requestId: "prog-lee",
      statusToken: "st_lee",
    }),
    ticket("t-sam", "Platinum", "BUYER", { displayName: "Sam R.", isYou: false }, {
      state: "UNAVAILABLE",
      reason: "TOP_TIER",
    }),
    ticket("t-dana", "General", "BUYER", { displayName: "Dana W.", isYou: false }, {
      state: "UNAVAILABLE",
      reason: "CHECKED_IN",
    }),
  ]
}

const listFor = (email: string): UpgradesResponse => {
  const key = email.toLowerCase()
  if (key === "down@test.com") {
    throw new ApiError("ticketing_unavailable", "Ticket system unavailable")
  }
  if (key === "none@test.com") {
    return { email, eventName, salesOpen: true, tickets: [] }
  }
  if (key === "closed@test.com") {
    return {
      email,
      eventName,
      salesOpen: false,
      tickets: [
        ticket("t-closed", "General", "HOLDER", { displayName: "You", isYou: true }, {
          state: "UNAVAILABLE",
          reason: "CLOSED",
        }),
      ],
    }
  }
  if (key === "vip@test.com") {
    return {
      email,
      eventName,
      salesOpen: true,
      tickets: [
        ticket("t-vip", "VIP", "HOLDER", { displayName: "You", isYou: true }, {
          state: "UNAVAILABLE",
          reason: "NO_OFFER",
        }),
      ],
    }
  }
  if (key === "progress@test.com") {
    return {
      email,
      eventName,
      salesOpen: true,
      tickets: [
        ticket("t-progress", "General", "HOLDER", { displayName: "You", isYou: true }, {
          state: "IN_PROGRESS",
          requestId: "prog-1",
          statusToken: "st_prog",
        }),
      ],
    }
  }
  if (key === "buyer@test.com") {
    return { email, eventName, salesOpen: true, tickets: applyUpgrades(prototypeTickets()) }
  }

  const offer = available(GENERAL_OFFER, GENERAL_PRICE)
  return {
    email,
    eventName,
    salesOpen: true,
    tickets: applyUpgrades([
      ticket(`t-${key}`, "General", "BOTH", { displayName: "You", isYou: true }, offer),
    ]),
  }
}

const applyUpgrades = (list: Ticket[]): Ticket[] => {
  return list.map((item) => {
    const { ticketId, upgrade } = item
    if (upgrade.state !== "AVAILABLE") return item
    if (appliedTickets.has(ticketId)) {
      return { ...item, ticketType: upgrade.toTicketType, upgrade: { state: "UNAVAILABLE", reason: "ALREADY_UPGRADED" } }
    }
    const open = openRequestFor(ticketId)
    if (!open) return item
    const { requestId, statusToken } = open
    return { ...item, upgrade: { state: "IN_PROGRESS", requestId, statusToken } }
  })
}

const noteCall = () => {
  const now = Date.now()
  while (attempts.length > 0 && now - attempts[0] > LIMIT_WINDOW_MS) attempts.shift()
  if (attempts.length >= LIMIT_MAX) {
    throw new ApiError("rate_limited", "Too many tries")
  }
  attempts.push(now)
}

export const sampleToken = (email: string, expiresAt: number): string => {
  return [TOKEN_PREFIX, btoa(email), expiresAt].join(".")
}

const readToken = (accessToken: string): Session | null => {
  const parts = accessToken.split(".")
  if (parts.length !== 3) return null
  const [prefix, encoded, expiry] = parts
  const expiresAt = Number(expiry)
  if (prefix !== TOKEN_PREFIX || !Number.isFinite(expiresAt)) return null
  try {
    return { accessToken, email: atob(encoded), expiresAt }
  } catch {
    return null
  }
}

const sessionFor = (accessToken: string): Session => {
  const session = readToken(accessToken)
  if (!session || session.expiresAt <= Date.now()) {
    throw new ApiError("unauthorized", "Session ended")
  }
  return session
}

const maskEmail = (email: string): string => {
  const [name, domain] = email.split("@")
  if (!domain) return "***"
  return `${name.slice(0, 1)}***@${domain}`
}

const checkoutUrl = (): string => {
  if (typeof window === "undefined") return "/sample-checkout.html"
  return `${window.location.origin}/sample-checkout.html`
}

const STUCK_BACKDATE_MS = 21 * 60 * 1000

const backdateFor = (mode: RequestMode): number => {
  if (mode === "stuck") return STUCK_BACKDATE_MS
  return 0
}

const checkoutFor = (needsUrl: boolean): string | null => {
  if (!needsUrl) return null
  return checkoutUrl()
}

const modeFor = (email: string): RequestMode => {
  switch (email.toLowerCase()) {
    case "fail@test.com":
      return "fail"
    case "expire@test.com":
      return "expire"
    case "undo@test.com":
      return "undo"
    case "stuck@test.com":
      return "stuck"
    case "pay@test.com":
      return "hold"
    default:
      return "progress"
  }
}

const statusOf = (request: SampleRequest, now = Date.now()): UpgradeStatus => {
  switch (request.mode) {
    case "fail":
      return "FAILED"
    case "expire":
      return "EXPIRED"
    case "undo":
      return "REVERSED"
    case "stuck":
    case "hold":
      return "CHECKOUT_CREATED"
    case "applying":
      return "APPLYING"
    case "progress": {
      const step = Math.floor((now - request.createdAtMs) / 4000)
      if (request.testMode) {
        if (step <= 0) return "PAID"
        if (step === 1) return "APPLYING"
        return "APPLIED"
      }
      const order: UpgradeStatus[] = ["CHECKOUT_CREATED", "PAID", "APPLYING", "APPLIED"]
      return order[Math.min(step, order.length - 1)]
    }
  }
}

const FINAL_SAMPLE: ReadonlySet<UpgradeStatus> = new Set(["APPLIED", "EXPIRED", "REVERSED", "FAILED"])

const isOpen = (request: SampleRequest): boolean => !FINAL_SAMPLE.has(statusOf(request))

const openRequestFor = (ticketId: string): SampleRequest | null => {
  const requestId = openByTicket.get(ticketId)
  if (!requestId) return null
  const request = requests.get(requestId)
  if (!request || !isOpen(request)) return null
  return request
}

const seed = (request: SampleRequest, persist = true) => {
  const { requestId, ticketId } = request
  requests.set(requestId, request)
  openByTicket.set(ticketId, requestId)
  if (persist) writeStore()
}

seed({
  requestId: "prog-lee",
  statusToken: "st_lee",
  email: "buyer@test.com",
  ticketId: "t-lee",
  checkoutUrl: null,
  testMode: false,
  fromTicketType: "General",
  toTicketType: "Platinum",
  priceCents: GENERAL_PRICE,
  currency: "USD",
  createdAt: new Date().toISOString(),
  createdAtMs: Date.now(),
  mode: "applying",
}, false)

seed({
  requestId: "prog-1",
  statusToken: "st_prog",
  email: "progress@test.com",
  ticketId: "t-progress",
  checkoutUrl: null,
  testMode: false,
  fromTicketType: "General",
  toTicketType: "Platinum",
  priceCents: GENERAL_PRICE,
  currency: "USD",
  createdAt: new Date().toISOString(),
  createdAtMs: Date.now(),
  mode: "applying",
}, false)

const restore = () => {
  const { requests: saved, applied } = readStore()
  saved.forEach((request) => seed(request, false))
  applied.forEach((ticketId) => appliedTickets.add(ticketId))
}

restore()

const toStatus = (request: SampleRequest): StatusResponse => {
  const status = statusOf(request)
  if (status === "APPLIED" && !appliedTickets.has(request.ticketId)) {
    appliedTickets.add(request.ticketId)
    writeStore()
  }
  const showUrl = status === "CHECKOUT_CREATED" && Boolean(request.checkoutUrl)
  return {
    status,
    fromTicketType: request.fromTicketType,
    toTicketType: request.toTicketType,
    holderEmailMasked: maskEmail(request.email),
    ...(showUrl && { checkoutUrl: request.checkoutUrl ?? undefined }),
    updatedAt: new Date(request.createdAtMs).toISOString(),
    testMode: request.testMode,
  }
}

const findTicket = (email: string, ticketId: string): Ticket => {
  const ticket = listFor(email).tickets.find((item) => item.ticketId === ticketId)
  if (!ticket) throw new ApiError("not_your_ticket", "Not your ticket")
  return ticket
}

export const sampleApi = {
  async requestOtp(email: string): Promise<void> {
    noteCall()
    void email
  },

  async verifyOtp(email: string, code: string): Promise<Session> {
    noteCall()
    if (code !== "000000") throw new ApiError("invalid_code", "Invalid code")
    const signedIn = email.trim()
    const expiresAt = Date.now() + SESSION_TTL_MS
    return { accessToken: sampleToken(signedIn, expiresAt), email: signedIn, expiresAt }
  },

  async getUpgrades(accessToken: string): Promise<UpgradesResponse> {
    const session = sessionFor(accessToken)
    return listFor(session.email)
  },

  async startCheckout(accessToken: string, ticketId: string, offerId: string): Promise<OpenRequest> {
    const session = sessionFor(accessToken)
    const found = findTicket(session.email, ticketId)
    const { upgrade } = found
    if (upgrade.state === "IN_PROGRESS") {
      const { requestId, statusToken } = upgrade
      throw new ApiError("upgrade_in_progress", "Upgrade in progress", { requestId, statusToken })
    }
    if (upgrade.state !== "AVAILABLE") {
      throw new ApiError("not_eligible", "Not eligible", { reason: upgrade.reason })
    }
    if (upgrade.offerId !== offerId) {
      throw new ApiError("not_eligible", "Offer changed", { reason: "NO_OFFER" })
    }
    const mode = modeFor(session.email)
    const testMode = mode === "progress"
    const needsUrl = mode === "hold" || mode === "stuck"
    const createdAtMs = Date.now() - backdateFor(mode)
    const request: SampleRequest = {
      requestId: crypto.randomUUID(),
      statusToken: `st_${crypto.randomUUID()}`,
      email: session.email,
      ticketId,
      checkoutUrl: checkoutFor(needsUrl),
      testMode,
      fromTicketType: found.ticketType,
      toTicketType: upgrade.toTicketType,
      priceCents: upgrade.priceCents,
      currency: upgrade.currency,
      createdAt: new Date(createdAtMs).toISOString(),
      createdAtMs,
      mode,
    }
    seed(request)
    return request
  },

  async getStatus(requestId: string, statusToken: string): Promise<StatusResponse> {
    const request = requests.get(requestId)
    if (!request || request.statusToken !== statusToken) {
      throw new ApiError("not_found", "Not found")
    }
    return toStatus(request)
  },
}
