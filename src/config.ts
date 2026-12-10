import { resolveSource } from "./types"

const rawSource = import.meta.env.VITE_DATA_SOURCE

export const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "")
export const upgradeSlug = import.meta.env.VITE_UPGRADE_SLUG || "bpw-2026-upgrade"
export const supportEmail =
  import.meta.env.VITE_SUPPORT_EMAIL || "support@valuetainment.com"

export const dataSource = resolveSource(rawSource, apiBase)

export const eventName = "Business Planning Workshop 2026"
export const eventWhen = "Dec 11"
