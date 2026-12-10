import { apiBase, dataSource, upgradeSlug } from "../config"
import { createLiveService, type UpgradesService } from "./live"
import { sampleApi } from "./sample"

export type { UpgradesService } from "./live"

const selectService = (): UpgradesService => {
  if (dataSource === "live") return createLiveService({ baseUrl: apiBase, slug: upgradeSlug })
  return sampleApi
}

export const upgrades = selectService()
