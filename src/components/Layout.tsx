import type { ReactNode } from "react"
import wordmark from "../assets/brand/bdc-wordmark-light.png"
import { supportEmail } from "../config"
import { useParentHeight } from "../flow/useParentHeight"
import { AnnouncerProvider } from "./Announcer"
import styles from "./Layout.module.css"

export const Layout = ({ children }: { children: ReactNode }) => {
  useParentHeight()

  return (
    <AnnouncerProvider>
      <div className={styles.shell}>
        <header className={styles.header}>
          <img className={styles.logo} src={wordmark} alt="Bet-David Consulting" width={840} height={137} />
        </header>
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <p>
            Questions? <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          </p>
          <p>Secure checkout by Shopify</p>
        </footer>
      </div>
    </AnnouncerProvider>
  )
}
