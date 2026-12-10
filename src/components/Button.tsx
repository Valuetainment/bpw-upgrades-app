import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react"
import { classes } from "../types"
import styles from "./Button.module.css"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "link"
  busy?: boolean
  children: ReactNode
}

export const Button = ({
  variant = "primary",
  busy = false,
  disabled,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) => {
  return (
    <button
      {...rest}
      type={type}
      className={classes(styles.button, styles[variant], className)}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
    >
      {busy && <span className={styles.spinner} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  )
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "primary" | "secondary"
  size?: "normal" | "large"
  href: string
  children: ReactNode
}

export const ButtonLink = ({ variant = "primary", size = "normal", className, children, ...rest }: ButtonLinkProps) => {
  return (
    <a {...rest} className={classes(styles.button, styles[variant], size === "large" && styles.large, className)}>
      {children}
    </a>
  )
}
