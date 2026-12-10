export const VISIBLE_MS = 3_000
export const HIDDEN_MS = 15_000
export const MAX_BACKOFF_MS = 30_000

export const nextDelay = (hidden: boolean): number => {
  if (hidden) return HIDDEN_MS
  return VISIBLE_MS
}

export const backoff = (previous: number): number => {
  if (previous < VISIBLE_MS) return VISIBLE_MS
  return Math.min(previous * 2, MAX_BACKOFF_MS)
}

export type PollOutcome = "continue" | "stop"

export type PollerOptions = {
  tick: () => Promise<PollOutcome>
  isHidden: () => boolean
  onError?: (error: unknown) => PollOutcome
}

export type Poller = {
  start: () => void
  stop: () => void
  wake: () => void
}

export const createPoller = ({ tick, isHidden, onError = () => "continue" }: PollerOptions): Poller => {
  let timer: ReturnType<typeof setTimeout> | null = null
  let running = false
  let inFlight = false
  let errorDelay = 0

  const clear = () => {
    if (timer === null) return
    clearTimeout(timer)
    timer = null
  }

  const schedule = (delay: number) => {
    clear()
    if (!running) return
    timer = setTimeout(run, delay)
  }

  const run = async () => {
    timer = null
    if (!running || inFlight) return
    inFlight = true
    let outcome: PollOutcome
    let delay: number
    try {
      outcome = await tick()
      errorDelay = 0
      delay = nextDelay(isHidden())
    } catch (error) {
      outcome = onError(error)
      errorDelay = backoff(errorDelay)
      delay = errorDelay
    } finally {
      inFlight = false
    }
    if (outcome === "stop") {
      running = false
      return
    }
    schedule(delay)
  }

  return {
    start() {
      if (running) return
      running = true
      schedule(0)
    },
    stop() {
      running = false
      clear()
    },
    wake() {
      if (!running || inFlight) return
      schedule(nextDelay(isHidden()))
    },
  }
}
