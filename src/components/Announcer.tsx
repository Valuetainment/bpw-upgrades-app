import { useCallback, useState, type ReactNode } from "react"
import { AnnounceContext } from "./announce"

export const AnnouncerProvider = ({ children }: { children: ReactNode }) => {
  const [message, setMessage] = useState("")
  const announce = useCallback((next: string) => setMessage(next), [])

  return (
    <AnnounceContext.Provider value={announce}>
      {children}
      <p className="visually-hidden" aria-live="polite" role="status">
        {message}
      </p>
    </AnnounceContext.Provider>
  )
}
