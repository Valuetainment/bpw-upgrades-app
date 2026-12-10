import { useCallback, useEffect, useState } from "react"
import { upgrades } from "../services/upgrades"
import { ApiError, isFinalStatus, paymentStalled, type OpenRequest, type StatusResponse } from "../types"
import { createPoller } from "./poller"
import { clearRequest } from "./storage"

type PollState = {
  forId: string
  snapshot: StatusResponse | null
  stalled: boolean
  missing: boolean
}

export type Polling = {
  snapshot: StatusResponse | null
  stalled: boolean
  missing: boolean
  checkAgain: () => void
}

const empty = (forId: string): PollState => ({ forId, snapshot: null, stalled: false, missing: false })

export const useStatusPolling = (request: OpenRequest | null): Polling => {
  const requestId = request?.requestId ?? ""
  const statusToken = request?.statusToken ?? ""
  const createdAt = request?.createdAt ?? ""
  const testMode = request?.testMode ?? false

  const [state, setState] = useState<PollState>(() => empty(requestId))
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!requestId) return

    let active = true
    const settle = (patch: Partial<PollState>) => {
      if (!active) return
      setState((current) => {
        const base = current.forId === requestId ? current : empty(requestId)
        return { ...base, ...patch }
      })
    }

    const poller = createPoller({
      isHidden: () => document.hidden,
      tick: async () => {
        const snapshot = await upgrades.getStatus(requestId, statusToken)
        if (!active) return "stop"
        const { status } = snapshot
        if (isFinalStatus(status)) {
          clearRequest()
          settle({ snapshot, stalled: false })
          return "stop"
        }
        const stalled = status === "CHECKOUT_CREATED" && !testMode && paymentStalled(createdAt)
        settle({ snapshot, stalled })
        if (stalled) return "stop"
        return "continue"
      },
      onError: (error) => {
        if (error instanceof ApiError && error.code === "not_found") {
          clearRequest()
          settle({ missing: true })
          return "stop"
        }
        return "continue"
      },
    })

    const onVisibility = () => poller.wake()
    poller.start()
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      active = false
      poller.stop()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [requestId, statusToken, createdAt, testMode, round])

  const checkAgain = useCallback(() => {
    setState((current) => ({ ...current, stalled: false }))
    setRound((value) => value + 1)
  }, [])

  const current = state.forId === requestId ? state : empty(requestId)
  const { snapshot, stalled, missing } = current
  return { snapshot, stalled, missing, checkAgain }
}
