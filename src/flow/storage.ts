import type { OpenRequest, Session } from "../types"

const SESSION_KEY = "bpw-upgrades.session"
const REQUEST_KEY = "bpw-upgrades.request"

export const loadSession = (): Session | null => {
  const raw = sessionStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    const session = JSON.parse(raw) as Session
    if (!session.accessToken || !session.email || session.expiresAt <= Date.now()) {
      sessionStorage.removeItem(SESSION_KEY)
      return null
    }
    return session
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

export const saveSession = (session: Session): void => {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export const clearSession = (): void => {
  sessionStorage.removeItem(SESSION_KEY)
}

export const loadRequest = (): OpenRequest | null => {
  const raw = localStorage.getItem(REQUEST_KEY)
  if (!raw) return null
  try {
    const request = JSON.parse(raw) as OpenRequest
    if (!request.requestId || !request.statusToken) {
      localStorage.removeItem(REQUEST_KEY)
      return null
    }
    return request
  } catch {
    localStorage.removeItem(REQUEST_KEY)
    return null
  }
}

export const saveRequest = (request: OpenRequest): void => {
  localStorage.setItem(REQUEST_KEY, JSON.stringify(request))
}

export const clearRequest = (): void => {
  localStorage.removeItem(REQUEST_KEY)
}

export const readStatusLink = (search: string): { requestId: string; statusToken: string } | null => {
  const params = new URLSearchParams(search)
  const requestId = params.get("r")
  const statusToken = params.get("t")
  if (!requestId || !statusToken) return null
  return { requestId, statusToken }
}

export const blankRequest = (requestId: string, statusToken: string): OpenRequest => {
  return {
    requestId,
    statusToken,
    checkoutUrl: null,
    testMode: false,
    fromTicketType: "",
    toTicketType: "Platinum",
    priceCents: 0,
    currency: "USD",
    createdAt: new Date().toISOString(),
  }
}
