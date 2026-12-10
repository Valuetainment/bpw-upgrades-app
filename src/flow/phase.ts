import type { OpenRequest, Session, Ticket, UpgradesResponse } from "../types"
import { blankRequest, loadRequest, loadSession, readStatusLink } from "./storage"

export type Phase =
  | { name: "email"; email: string; error: string | null }
  | { name: "code"; email: string; error: string | null; sentAt: number }
  | { name: "tickets"; session: Session; data: UpgradesResponse; error: string | null }
  | { name: "confirm"; session: Session; data: UpgradesResponse; ticket: Ticket; error: string | null }
  | { name: "status"; session: Session | null; request: OpenRequest; popupBlocked: boolean }
  | { name: "problem"; message: string; session: Session | null }

export const initialPhase = (search: string): Phase => {
  const session = loadSession()
  const link = readStatusLink(search)
  if (link) {
    const { requestId, statusToken } = link
    return { name: "status", session, request: blankRequest(requestId, statusToken), popupBlocked: false }
  }

  const saved = loadRequest()
  if (saved) return { name: "status", session, request: saved, popupBlocked: false }

  return { name: "email", email: "", error: null }
}

export const sessionOf = (phase: Phase): Session | null => {
  if ("session" in phase) return phase.session
  return null
}

export const sessionIsLive = (session: Session, now = Date.now()): boolean => {
  return session.expiresAt > now
}
