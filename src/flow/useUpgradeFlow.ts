import { useState } from "react"
import { upgrades } from "../services/upgrades"
import {
  ApiError,
  messageFor,
  sortTickets,
  type OpenRequest,
  type Session,
  type Ticket,
  type UpgradesResponse,
} from "../types"
import { initialPhase, sessionIsLive, sessionOf, type Phase } from "./phase"
import { blankRequest, clearRequest, clearSession, saveRequest, saveSession } from "./storage"
import { useStatusPolling, type Polling } from "./useStatusPolling"

const { requestOtp, verifyOtp, getUpgrades, startCheckout } = upgrades

const SESSION_ENDED = "Your session ended. Enter your email again."
const RETRY_CODES = new Set(["not_eligible", "not_your_ticket", "upgrades_closed"])

export type FlowActions = {
  submitEmail: (email: string) => void
  submitCode: (code: string) => void
  resendCode: () => void
  changeEmail: () => void
  signOut: () => void
  chooseUpgrade: (ticketId: string) => void
  backToTickets: () => void
  confirmCheckout: () => void
  reopenCheckout: () => void
  checkoutOpened: () => void
  checkAgain: () => void
  startAgain: () => void
  retry: () => void
}

export type Flow = {
  phase: Phase
  busy: boolean
  polling: Polling
  actions: FlowActions
}

const openTab = (url: string): boolean => {
  const tab = window.open(url, "_blank")
  if (!tab) return false
  tab.opener = null
  return true
}

const statusPhase = (session: Session | null, request: OpenRequest, popupBlocked = false): Phase => {
  return { name: "status", session, request, popupBlocked }
}

const inProgressRequest = (requestId: string, statusToken: string, fromTicketType: string): OpenRequest => {
  return { ...blankRequest(requestId, statusToken), fromTicketType }
}

export const useUpgradeFlow = (): Flow => {
  const [phase, setPhase] = useState<Phase>(() => initialPhase(window.location.search))
  const [busy, setBusy] = useState(false)

  const request = phase.name === "status" ? phase.request : null
  const polling = useStatusPolling(request)

  const run = async (task: () => Promise<void>) => {
    setBusy(true)
    try {
      await task()
    } finally {
      setBusy(false)
    }
  }

  const endSession = (email = "") => {
    clearSession()
    setPhase({ name: "email", email, error: SESSION_ENDED })
  }

  const showTickets = async (session: Session, error: string | null = null) => {
    try {
      const data = sortTickets(await getUpgrades(session.accessToken))
      setPhase({ name: "tickets", session, data, error })
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === "unauthorized") {
        endSession(session.email)
        return
      }
      setPhase({ name: "problem", message: messageFor(failure), session })
    }
  }

  const withLiveSession = (next: (session: Session) => void) => {
    const session = sessionOf(phase)
    if (!session) {
      endSession()
      return
    }
    if (!sessionIsLive(session)) {
      endSession(session.email)
      return
    }
    next(session)
  }

  const submitEmail = (email: string) => {
    const trimmed = email.trim()
    void run(async () => {
      try {
        await requestOtp(trimmed)
        setPhase({ name: "code", email: trimmed, error: null, sentAt: Date.now() })
      } catch (failure) {
        setPhase({ name: "email", email: trimmed, error: messageFor(failure) })
      }
    })
  }

  const submitCode = (code: string) => {
    const current = phase
    if (current.name !== "code") return
    void run(async () => {
      try {
        const session = await verifyOtp(current.email, code)
        saveSession(session)
        await showTickets(session)
      } catch (failure) {
        setPhase({ ...current, error: messageFor(failure) })
      }
    })
  }

  const resendCode = () => {
    const current = phase
    if (current.name !== "code") return
    void run(async () => {
      try {
        await requestOtp(current.email)
        setPhase({ ...current, error: null, sentAt: Date.now() })
      } catch (failure) {
        setPhase({ ...current, error: messageFor(failure) })
      }
    })
  }

  const changeEmail = () => {
    const current = phase
    if (current.name !== "code") return
    setPhase({ name: "email", email: current.email, error: null })
  }

  const signOut = () => {
    clearSession()
    setPhase({ name: "email", email: "", error: null })
  }

  const chooseUpgrade = (ticketId: string) => {
    const current = phase
    if (current.name !== "tickets") return
    const ticket = current.data.tickets.find((item) => item.ticketId === ticketId)
    if (!ticket) return
    withLiveSession((session) => openTicket(session, current.data, ticket))
  }

  const openTicket = (session: Session, data: UpgradesResponse, ticket: Ticket) => {
    const { upgrade, ticketType } = ticket
    if (upgrade.state === "IN_PROGRESS") {
      const { requestId, statusToken } = upgrade
      const saved = inProgressRequest(requestId, statusToken, ticketType)
      saveRequest(saved)
      setPhase(statusPhase(session, saved))
      return
    }
    if (upgrade.state !== "AVAILABLE") return
    setPhase({ name: "confirm", session, data, ticket, error: null })
  }

  const backToTickets = () => {
    withLiveSession((session) => void run(() => showTickets(session)))
  }

  const confirmCheckout = () => {
    const current = phase
    if (current.name !== "confirm") return
    const { ticket } = current
    const { upgrade, ticketId, ticketType } = ticket
    if (upgrade.state !== "AVAILABLE") return

    withLiveSession((session) => {
      void run(async () => {
        try {
          const created = await startCheckout(session.accessToken, ticketId, upgrade.offerId)
          saveRequest(created)
          const { checkoutUrl, testMode } = created
          let popupBlocked = false
          if (!testMode && checkoutUrl) popupBlocked = !openTab(checkoutUrl)
          setPhase(statusPhase(session, created, popupBlocked))
        } catch (failure) {
          handleCheckoutFailure(failure, session, ticketType)
        }
      })
    })
  }

  const handleCheckoutFailure = (failure: unknown, session: Session, ticketType: string) => {
    if (!(failure instanceof ApiError)) {
      setPhase((current) => withError(current, messageFor(failure)))
      return
    }
    const { code, requestId, statusToken } = failure
    if (code === "upgrade_in_progress" && requestId && statusToken) {
      const saved = inProgressRequest(requestId, statusToken, ticketType)
      saveRequest(saved)
      setPhase(statusPhase(session, saved))
      return
    }
    if (code === "unauthorized") {
      endSession(session.email)
      return
    }
    if (RETRY_CODES.has(code)) {
      void showTickets(session, messageFor(failure))
      return
    }
    setPhase((current) => withError(current, messageFor(failure)))
  }

  const reopenCheckout = () => {
    const current = phase
    if (current.name !== "status") return
    const url = polling.snapshot?.checkoutUrl ?? current.request.checkoutUrl
    if (!url) return
    setPhase({ ...current, popupBlocked: !openTab(url) })
  }

  const checkoutOpened = () => {
    if (phase.name !== "status") return
    setPhase({ ...phase, popupBlocked: false })
  }

  const startAgain = () => {
    clearRequest()
    withLiveSession((session) => void run(() => showTickets(session)))
  }

  const retry = () => {
    withLiveSession((session) => void run(() => showTickets(session)))
  }

  return {
    phase,
    busy,
    polling,
    actions: {
      submitEmail,
      submitCode,
      resendCode,
      changeEmail,
      signOut,
      chooseUpgrade,
      backToTickets,
      confirmCheckout,
      reopenCheckout,
      checkoutOpened,
      checkAgain: polling.checkAgain,
      startAgain,
      retry,
    },
  }
}

const withError = (phase: Phase, error: string): Phase => {
  if (phase.name === "confirm" || phase.name === "tickets") return { ...phase, error }
  return phase
}
