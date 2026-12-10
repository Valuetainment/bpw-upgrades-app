import type { ReactNode } from "react"
import { eventName, eventWhen } from "../config"
import { classes, tierClass } from "../types"
import styles from "./TicketStub.module.css"

type TicketStubProps = {
  ticketType: string
  isYou?: boolean
  holder: string
  children?: ReactNode
}

export const TicketStub = ({ ticketType, isYou = false, holder, children }: TicketStubProps) => {
  const tier = tierClass(ticketType)

  return (
    <article className={styles.stub} aria-label={`${ticketType} ticket`}>
      <div className={classes(styles.band, styles[tier])} aria-hidden="true">
        <span className={styles.bandLabel}>{ticketType}</span>
      </div>
      <div className={styles.body}>
        <p className={styles.event}>
          {eventName} · <span className={styles.when}>{eventWhen}</span>
        </p>
        <h2 className={styles.tier}>
          {ticketType}
          {isYou && <span className={styles.you}>You</span>}
        </h2>
        <p className={styles.holder}>{holder}</p>
        {children && <div className={styles.action}>{children}</div>}
      </div>
    </article>
  )
}
