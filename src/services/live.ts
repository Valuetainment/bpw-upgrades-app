import {
  ApiError,
  REACH,
  asErrorCode,
  codeFromStatus,
  type OpenRequest,
  type Session,
  type StatusResponse,
  type UpgradesResponse,
} from "../types"

export type UpgradesService = {
  requestOtp(email: string): Promise<void>
  verifyOtp(email: string, code: string): Promise<Session>
  getUpgrades(accessToken: string): Promise<UpgradesResponse>
  startCheckout(accessToken: string, ticketId: string, offerId: string): Promise<OpenRequest>
  getStatus(requestId: string, statusToken: string): Promise<StatusResponse>
}

export type LiveConfig = {
  baseUrl: string
  slug: string
  fetchImpl?: typeof fetch
}

type SendInit = {
  method: "GET" | "POST"
  token?: string
  body?: unknown
}

type VerifyBody = {
  accessToken?: string
  email?: string
  expiresInSeconds?: number
}

const SESSION_SECONDS = 30 * 60

const readString = (body: Record<string, unknown>, key: string): string | undefined => {
  const value = body[key]
  if (typeof value === "string") return value
  return undefined
}

const errorFrom = (status: number, body: Record<string, unknown>): ApiError => {
  const fallback = codeFromStatus(status)
  return new ApiError(asErrorCode(body.error, fallback), REACH, {
    requestId: readString(body, "requestId"),
    statusToken: readString(body, "statusToken"),
    reason: readString(body, "reason"),
  })
}

const headersFor = ({ token, body }: SendInit): Record<string, string> => {
  const headers: Record<string, string> = { accept: "application/json" }
  if (body) headers["content-type"] = "application/json"
  if (token) headers.authorization = `Bearer ${token}`
  return headers
}

export const createLiveService = ({ baseUrl, slug, fetchImpl = fetch }: LiveConfig): UpgradesService => {
  const root = `${baseUrl.replace(/\/$/, "")}/api/v1/quizzes/${slug}`

  const send = async <T,>(path: string, init: SendInit): Promise<T> => {
    if (!baseUrl) throw new ApiError("network", REACH)
    const { method, body } = init

    let response: Response
    try {
      response = await fetchImpl(`${root}${path}`, {
        method,
        headers: headersFor(init),
        body: body ? JSON.stringify(body) : undefined,
      })
    } catch {
      throw new ApiError("network", REACH)
    }

    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>
    if (!response.ok) throw errorFrom(response.status, payload)
    return payload as T
  }

  return {
    async requestOtp(email) {
      await send("/request-otp", { method: "POST", body: { email } })
    },

    async verifyOtp(email, code) {
      const body = await send<VerifyBody>("/verify-otp", { method: "POST", body: { email, code } })
      const { accessToken, email: signedIn, expiresInSeconds = SESSION_SECONDS } = body
      if (!accessToken || !signedIn) throw new ApiError("network", REACH)
      return { accessToken, email: signedIn, expiresAt: Date.now() + expiresInSeconds * 1000 }
    },

    getUpgrades(accessToken) {
      return send<UpgradesResponse>("/upgrades", { method: "GET", token: accessToken })
    },

    async startCheckout(accessToken, ticketId, offerId) {
      const body = await send<Partial<OpenRequest>>("/upgrades/checkout", {
        method: "POST",
        token: accessToken,
        body: { ticketId, offerId },
      })
      const {
        requestId = "",
        statusToken = "",
        checkoutUrl = null,
        testMode,
        fromTicketType = "",
        toTicketType = "Platinum",
        priceCents = 0,
        currency = "USD",
      } = body
      if (!requestId || !statusToken) throw new ApiError("network", REACH)
      let simulated = !checkoutUrl
      if (typeof testMode === "boolean") simulated = testMode
      return {
        requestId,
        statusToken,
        checkoutUrl,
        testMode: simulated,
        fromTicketType,
        toTicketType,
        priceCents,
        currency,
        createdAt: new Date().toISOString(),
      }
    },

    getStatus(requestId, statusToken) {
      const path = `/upgrades/status/${encodeURIComponent(requestId)}?t=${encodeURIComponent(statusToken)}`
      return send<StatusResponse>(path, { method: "GET" })
    },
  }
}
