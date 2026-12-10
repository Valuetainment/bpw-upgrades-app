import type { StatusView } from "../types"

export type StatusCopy = {
  title: string
  body: string
  tone: "progress" | "info" | "ok" | "warn"
}

export const STATUS_COPY: Record<StatusView, StatusCopy> = {
  loading: {
    title: "Checking your upgrade",
    body: "One moment while we look up this upgrade.",
    tone: "progress",
  },
  waiting: {
    title: "Finish payment on Shopify",
    body: "We opened Shopify's secure checkout in a new tab. Keep this page open. It updates by itself.",
    tone: "progress",
  },
  popup: {
    title: "One more step",
    body: "Your browser blocked the new tab.",
    tone: "info",
  },
  paid: {
    title: "Payment received",
    body: "Upgrading your ticket…",
    tone: "progress",
  },
  done: {
    title: "You're Platinum",
    body: "Your ticket is now Platinum. Use the same email to join Zoom. You may need to leave and rejoin.",
    tone: "ok",
  },
  staff: {
    title: "We've got your payment",
    body: "Our team is finishing your upgrade and will email you within a few hours. You don't need to do anything.",
    tone: "warn",
  },
  expired: {
    title: "Checkout expired",
    body: "Nothing was charged.",
    tone: "info",
  },
  undone: {
    title: "Upgrade undone",
    body: "Our team undid this upgrade. Contact support with questions.",
    tone: "info",
  },
  still: {
    title: "Still waiting for payment",
    body: "If you paid, it can take a few minutes.",
    tone: "info",
  },
}

export type StepState = {
  checkoutOpened: boolean
  paymentReceived: boolean
  upgraded: boolean
}

const STEP_STATE: Record<StatusView, StepState> = {
  loading: { checkoutOpened: false, paymentReceived: false, upgraded: false },
  waiting: { checkoutOpened: true, paymentReceived: false, upgraded: false },
  popup: { checkoutOpened: false, paymentReceived: false, upgraded: false },
  paid: { checkoutOpened: true, paymentReceived: true, upgraded: false },
  done: { checkoutOpened: true, paymentReceived: true, upgraded: true },
  staff: { checkoutOpened: true, paymentReceived: true, upgraded: false },
  expired: { checkoutOpened: true, paymentReceived: false, upgraded: false },
  undone: { checkoutOpened: true, paymentReceived: true, upgraded: false },
  still: { checkoutOpened: true, paymentReceived: false, upgraded: false },
}

export const stepsFor = (view: StatusView): { label: string; done: boolean }[] => {
  const { checkoutOpened, paymentReceived, upgraded } = STEP_STATE[view]
  return [
    { label: "Checkout opened", done: checkoutOpened },
    { label: "Payment received", done: paymentReceived },
    { label: "Ticket upgraded", done: upgraded },
  ]
}
