import { useEffect, useRef, type ReactNode } from "react"
import { useAnnounce } from "./announce"
import styles from "./Screen.module.css"

type ScreenProps = {
  title: string
  lead?: ReactNode
  aside?: ReactNode
  children?: ReactNode
}

export const Screen = ({ title, lead, aside, children }: ScreenProps) => {
  const heading = useRef<HTMLHeadingElement>(null)
  const announce = useAnnounce()

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    announce(title)
  }, [title, announce])

  return (
    <section className={styles.screen} aria-labelledby="screen-title">
      <header className={styles.head}>
        {aside}
        <h1 id="screen-title" ref={heading} tabIndex={-1} className={styles.title}>
          {title}
        </h1>
        {lead && <div className={styles.lead}>{lead}</div>}
      </header>
      {children}
    </section>
  )
}
