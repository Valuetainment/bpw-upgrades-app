export type Relation = "HOLDER" | "BUYER" | "BOTH"

export type UnavailableReason =
  | "TOP_TIER"
  | "CHECKED_IN"
  | "NO_OFFER"
  | "CLOSED"
  | "ALREADY_UPGRADED"

export type UpgradeStatus =
  | "CHECKOUT_CREATED"
  | "PAID"
  | "APPLYING"
  | "ORDER_CREATED"
  | "APPLIED"
  | "FAILED"
  | "REFUND_NEEDED"
  | "EXPIRED"
  | "REVERSING"
  | "REVERSED"

export type DataSource = "sample" | "live"

export type Holder = {
  displayName: string
  isYou: boolean
}

export type TicketUpgrade =
  | {
      state: "AVAILABLE"
      offerId: string
      toTicketType: string
      priceCents: number
      currency: string
    }
  | {
      state: "IN_PROGRESS"
      requestId: string
      statusToken: string
    }
  | {
      state: "UNAVAILABLE"
      reason: UnavailableReason
    }

export type Ticket = {
  ticketId: string
  ticketType: string
  relation: Relation
  holder: Holder | null
  upgrade: TicketUpgrade
}

export type UpgradesResponse = {
  email: string
  eventName: string
  salesOpen: boolean
  tickets: Ticket[]
}

export type StatusResponse = {
  status: UpgradeStatus
  fromTicketType: string
  toTicketType: string
  holderEmailMasked: string
  checkoutUrl?: string
  updatedAt: string
  testMode?: boolean
}

export type Session = {
  accessToken: string
  email: string
  expiresAt: number
}

export type OpenRequest = {
  requestId: string
  statusToken: string
  checkoutUrl: string | null
  testMode: boolean
  fromTicketType: string
  toTicketType: string
  priceCents: number
  currency: string
  createdAt: string
}

export type ApiErrorCode =
  | "invalid_code"
  | "rate_limited"
  | "quiz_not_found"
  | "unauthorized"
  | "ticketing_unavailable"
  | "upgrade_in_progress"
  | "not_eligible"
  | "not_your_ticket"
  | "upgrades_closed"
  | "not_found"
  | "network"

export const REACH = "We can't reach our ticket system right now. Try again in a minute."

const MESSAGES: Record<ApiErrorCode, string> = {
  invalid_code: "That code is wrong or has expired.",
  rate_limited: "Too many tries. Wait 15 minutes and try again.",
  quiz_not_found: REACH,
  unauthorized: "Your session ended. Enter your email again.",
  ticketing_unavailable: REACH,
  upgrade_in_progress: REACH,
  not_eligible: "This ticket can't be upgraded any more.",
  not_your_ticket: "This ticket isn't linked to your email.",
  upgrades_closed: "Upgrades are closed right now. Your tickets are unchanged.",
  not_found: REACH,
  network: REACH,
}

export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly requestId?: string
  readonly statusToken?: string
  readonly reason?: string

  constructor(
    code: ApiErrorCode,
    message: string,
    extra: { requestId?: string; statusToken?: string; reason?: string } = {},
  ) {
    super(message)
    const { requestId, statusToken, reason } = extra
    this.name = "ApiError"
    this.code = code
    this.requestId = requestId
    this.statusToken = statusToken
    this.reason = reason
  }
}

export const messageFor = (error: unknown): string => {
  if (!(error instanceof ApiError)) return REACH
  return MESSAGES[error.code]
}

export const classes = (...names: Array<string | false | null | undefined>): string => {
  return names.filter(Boolean).join(" ")
}

export const resolveSource = (raw: string | undefined, base: string): DataSource => {
  if (raw === "live") return "live"
  if (raw === "sample") return "sample"
  if (base) return "live"
  return "sample"
}

export const formatDollars = (cents: number): string => {
  const amount = cents / 100
  if (Number.isInteger(amount)) return `$${amount}`
  return `$${amount.toFixed(2)}`
}

export const upgradeButtonLabel = (cents: number): string => {
  return `Upgrade to Platinum — ${formatDollars(cents)}`
}

export const priceLine = (cents: number): string => {
  return `${formatDollars(cents)} + tax where applicable`
}

export const holderLine = ({ holder }: Ticket): string => {
  if (!holder) return "Not assigned yet"
  const { isYou, displayName } = holder
  if (isYou) return "You hold this ticket"
  return `Held by ${displayName}`
}

const UNAVAILABLE: Record<UnavailableReason, string> = {
  TOP_TIER: "Already Platinum — nothing to upgrade",
  CHECKED_IN: "Checked in — can't be upgraded now",
  NO_OFFER: "Upgrades aren't available for this ticket",
  CLOSED: "Upgrades are closed right now.",
  ALREADY_UPGRADED: "This ticket was already upgraded.",
}

export const unavailableLine = (reason: UnavailableReason): string => {
  return UNAVAILABLE[reason]
}

export const holderName = ({ holder }: Ticket): string => {
  if (!holder) return "Not assigned yet"
  const { isYou, displayName } = holder
  if (isYou) return "You"
  return displayName
}

export const confirmNote = ({ holder }: Ticket): string | null => {
  if (!holder) {
    return "The new Platinum ticket stays unassigned. You can assign it on the ticket page."
  }
  const { isYou, displayName } = holder
  if (isYou) return null
  return `${displayName} will hold the new Platinum ticket and can join Zoom with the same email.`
}

export const tierClass = (ticketType: string): string => {
  const key = ticketType.toLowerCase()
  if (key === "general" || key === "gold" || key === "platinum") return key
  return "other"
}

const STATE_RANK = { AVAILABLE: 0, IN_PROGRESS: 1, UNAVAILABLE: 2 } as const

export const sortTickets = <T extends { tickets: Ticket[] }>(data: T): T => {
  const { tickets, ...rest } = data
  const ranked = tickets.map((ticket, index) => ({ ticket, index }))
  ranked.sort((left, right) => {
    const byState = STATE_RANK[left.ticket.upgrade.state] - STATE_RANK[right.ticket.upgrade.state]
    if (byState !== 0) return byState
    return left.index - right.index
  })
  return { ...rest, tickets: ranked.map(({ ticket }) => ticket) } as T
}

const FINAL: ReadonlySet<UpgradeStatus> = new Set([
  "APPLIED",
  "FAILED",
  "REFUND_NEEDED",
  "EXPIRED",
  "REVERSING",
  "REVERSED",
])

export const isFinalStatus = (status: UpgradeStatus): boolean => {
  return FINAL.has(status)
}

export type StatusView =
  | "loading"
  | "waiting"
  | "popup"
  | "paid"
  | "done"
  | "staff"
  | "expired"
  | "undone"
  | "still"

export type StatusInput = {
  status: UpgradeStatus | null
  testMode: boolean
  popupBlocked: boolean
  stalled: boolean
  hasCheckoutUrl: boolean
}

const STATUS_VIEW: Record<UpgradeStatus, StatusView> = {
  APPLIED: "done",
  FAILED: "staff",
  REFUND_NEEDED: "staff",
  EXPIRED: "expired",
  REVERSING: "undone",
  REVERSED: "undone",
  PAID: "paid",
  APPLYING: "paid",
  ORDER_CREATED: "paid",
  CHECKOUT_CREATED: "waiting",
}

export const statusView = (input: StatusInput): StatusView => {
  const { status, testMode, popupBlocked, stalled, hasCheckoutUrl } = input
  if (stalled && (status === null || status === "CHECKOUT_CREATED")) return "still"
  if (!status) return pendingView({ testMode, popupBlocked, hasCheckoutUrl })
  if (status === "CHECKOUT_CREATED") return checkoutView({ testMode, popupBlocked })
  return STATUS_VIEW[status]
}

const pendingView = ({
  testMode,
  popupBlocked,
  hasCheckoutUrl,
}: Pick<StatusInput, "testMode" | "popupBlocked" | "hasCheckoutUrl">): StatusView => {
  if (testMode) return "paid"
  if (popupBlocked) return "popup"
  if (hasCheckoutUrl) return "waiting"
  return "loading"
}

const checkoutView = ({
  testMode,
  popupBlocked,
}: Pick<StatusInput, "testMode" | "popupBlocked">): StatusView => {
  if (testMode) return "paid"
  if (popupBlocked) return "popup"
  return "waiting"
}

export const PAYMENT_WAIT_MS = 20 * 60 * 1000

export const paymentStalled = (createdAt: string, now = Date.now()): boolean => {
  const created = Date.parse(createdAt)
  if (Number.isNaN(created)) return false
  return now - created >= PAYMENT_WAIT_MS
}

export const digitsOnly = (value: string): string => {
  return value.replace(/\D/g, "")
}

export const replaceTyped = (typed: string, previous: string): string => {
  if (!previous || typed.length !== 2) return typed
  const at = typed.indexOf(previous)
  if (at === -1) return typed
  return typed.slice(0, at) + typed.slice(at + 1)
}

export const secondsLeft = (sentAt: number, now: number, waitSeconds = 60): number => {
  const elapsed = Math.floor((now - sentAt) / 1000)
  return Math.max(0, waitSeconds - elapsed)
}

export const looksLikeEmail = (value: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

const HTTP_CODES: Record<number, ApiErrorCode> = {
  401: "unauthorized",
  403: "not_your_ticket",
  404: "not_found",
  409: "not_eligible",
  423: "upgrades_closed",
  429: "rate_limited",
  503: "ticketing_unavailable",
}

const KNOWN = new Set<string>(Object.keys(MESSAGES))

export const codeFromStatus = (status: number): ApiErrorCode => {
  return HTTP_CODES[status] ?? "network"
}

export const asErrorCode = (value: unknown, fallback: ApiErrorCode): ApiErrorCode => {
  if (typeof value === "string" && KNOWN.has(value)) return value as ApiErrorCode
  return fallback
}
