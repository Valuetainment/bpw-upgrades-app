import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { HIDDEN_MS, MAX_BACKOFF_MS, VISIBLE_MS, backoff, createPoller, nextDelay, type PollOutcome } from "./poller"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe("delays", () => {
  it("polls slower when hidden", () => {
    expect(nextDelay(false)).toBe(VISIBLE_MS)
    expect(nextDelay(true)).toBe(HIDDEN_MS)
  })

  it("backs off 3, 6, 12, 24, then caps at 30 seconds", () => {
    const seen: number[] = []
    let delay = 0
    for (let i = 0; i < 6; i += 1) {
      delay = backoff(delay)
      seen.push(delay)
    }
    expect(seen).toEqual([3_000, 6_000, 12_000, 24_000, MAX_BACKOFF_MS, MAX_BACKOFF_MS])
  })
})

describe("createPoller", () => {
  it("runs at once, then every 3 seconds", async () => {
    const tick = vi.fn(async (): Promise<PollOutcome> => "continue")
    const poller = createPoller({ tick, isHidden: () => false })
    poller.start()
    await vi.advanceTimersByTimeAsync(0)
    expect(tick).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(VISIBLE_MS)
    expect(tick).toHaveBeenCalledTimes(2)
    poller.stop()
  })

  it("stops on a final outcome and leaves no timer", async () => {
    const tick = vi.fn(async (): Promise<PollOutcome> => "stop")
    const poller = createPoller({ tick, isHidden: () => false })
    poller.start()
    await vi.advanceTimersByTimeAsync(0)
    expect(vi.getTimerCount()).toBe(0)
    poller.wake()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(tick).toHaveBeenCalledTimes(1)
  })

  it("clears its timer on stop", async () => {
    const tick = vi.fn(async (): Promise<PollOutcome> => "continue")
    const poller = createPoller({ tick, isHidden: () => false })
    poller.start()
    await vi.advanceTimersByTimeAsync(0)
    poller.stop()
    expect(vi.getTimerCount()).toBe(0)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(tick).toHaveBeenCalledTimes(1)
  })

  it("does not start a second loop while a check is in flight", async () => {
    let release: (outcome: PollOutcome) => void = () => {}
    const tick = vi.fn(() => new Promise<PollOutcome>((resolve) => (release = resolve)))
    const poller = createPoller({ tick, isHidden: () => false })
    poller.start()
    await vi.advanceTimersByTimeAsync(0)
    poller.wake()
    poller.wake()
    await vi.advanceTimersByTimeAsync(VISIBLE_MS * 3)
    expect(tick).toHaveBeenCalledTimes(1)
    release("continue")
    await vi.advanceTimersByTimeAsync(VISIBLE_MS)
    expect(tick).toHaveBeenCalledTimes(2)
    poller.stop()
  })

  it("does not reschedule when stopped mid-check", async () => {
    let release: (outcome: PollOutcome) => void = () => {}
    const tick = vi.fn(() => new Promise<PollOutcome>((resolve) => (release = resolve)))
    const poller = createPoller({ tick, isHidden: () => false })
    poller.start()
    await vi.advanceTimersByTimeAsync(0)
    poller.stop()
    release("continue")
    await vi.advanceTimersByTimeAsync(60_000)
    expect(tick).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it("keeps polling through network errors with backoff", async () => {
    const tick = vi.fn(async (): Promise<PollOutcome> => {
      throw new Error("offline")
    })
    const poller = createPoller({ tick, isHidden: () => false })
    poller.start()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(3_000)
    await vi.advanceTimersByTimeAsync(6_000)
    expect(tick).toHaveBeenCalledTimes(3)
    poller.stop()
  })

  it("lets the error handler stop the loop", async () => {
    const tick = vi.fn(async (): Promise<PollOutcome> => {
      throw new Error("missing")
    })
    const poller = createPoller({ tick, isHidden: () => false, onError: () => "stop" })
    poller.start()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(tick).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })
})
