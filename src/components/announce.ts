import { createContext, useContext } from "react"

export type Announce = (message: string) => void

export const AnnounceContext = createContext<Announce>(() => {})

export const useAnnounce = (): Announce => {
  return useContext(AnnounceContext)
}
