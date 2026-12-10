import type { ReactNode } from "react"
import { classes } from "../types"
import styles from "./Banner.module.css"

type BannerProps = {
  tone: "error" | "info" | "warn" | "ok"
  children: ReactNode
  action?: ReactNode
}

export const Banner = ({ tone, children, action }: BannerProps) => {
  const role = tone === "error" ? "alert" : "status"

  return (
    <div className={classes(styles.banner, styles[tone])} role={role}>
      <p>{children}</p>
      {action}
    </div>
  )
}
