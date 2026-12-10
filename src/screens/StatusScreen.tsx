import { Banner } from "../components/Banner"
import { Button, ButtonLink } from "../components/Button"
import { Card } from "../components/Card"
import { Screen } from "../components/Screen"
import { StatusSteps } from "../components/StatusSteps"
import { TierChange } from "../components/TierChange"
import { supportEmail } from "../config"
import { classes, type StatusView } from "../types"
import { STATUS_COPY, stepsFor } from "./statusCopy"
import styles from "./StatusScreen.module.css"

export type StatusScreenProps = {
  view: StatusView
  fromTicketType: string
  toTicketType: string
  testMode: boolean
  checkoutUrl: string | null
  signedIn: boolean
  onReopen: () => void
  onOpened: () => void
  onCheckAgain: () => void
  onStartAgain: () => void
  onBack: () => void
}

export const StatusScreen = (props: StatusScreenProps) => {
  const { view, fromTicketType, toTicketType, testMode } = props
  const { title, body, tone } = STATUS_COPY[view]
  const showChange = Boolean(fromTicketType) && view !== "expired"

  return (
    <Screen title={title}>
      <Card>
        {testMode && <Banner tone="warn">TEST MODE — no payment taken</Banner>}
        <div className={classes(styles.icon, styles[tone])} aria-hidden="true" />
        {showChange && <TierChange from={fromTicketType} to={toTicketType || "Platinum"} />}
        <p className={classes(styles.body, tone === "warn" && styles.warnBody)}>{body}</p>
        <StatusSteps steps={stepsFor(view)} />
        <StatusActions {...props} />
      </Card>
    </Screen>
  )
}

const SupportLink = () => {
  return (
    <ButtonLink variant="secondary" href={`mailto:${supportEmail}`}>
      Contact support
    </ButtonLink>
  )
}

type CheckoutLinkProps = {
  url: string
  label: string
  onOpened: () => void
}

const CheckoutLink = ({ url, label, onOpened }: CheckoutLinkProps) => {
  return (
    <ButtonLink href={url} target="_blank" rel="noopener noreferrer" size="large" onClick={onOpened}>
      {label}
    </ButtonLink>
  )
}

const StatusActions = (props: StatusScreenProps) => {
  const { view, checkoutUrl, signedIn, onReopen, onOpened, onCheckAgain, onStartAgain, onBack } = props
  switch (view) {
    case "waiting":
      if (!checkoutUrl) return null
      return (
        <Button variant="secondary" onClick={onReopen}>
          Reopen checkout
        </Button>
      )
    case "popup":
      if (!checkoutUrl) return null
      return <CheckoutLink url={checkoutUrl} label="Open secure checkout" onOpened={onOpened} />
    case "still":
      return (
        <div className={styles.actions}>
          <Button onClick={onCheckAgain}>Check again</Button>
          {checkoutUrl && (
            <Button variant="secondary" onClick={onReopen}>
              Reopen checkout
            </Button>
          )}
        </div>
      )
    case "done":
      return (
        <Button variant="secondary" onClick={onBack}>
          {backLabel(signedIn)}
        </Button>
      )
    case "expired":
      return <Button onClick={onStartAgain}>Start again</Button>
    case "staff":
    case "undone":
      return <SupportLink />
    default:
      return null
  }
}

const backLabel = (signedIn: boolean): string => {
  if (signedIn) return "Back to my tickets"
  return "Sign in to see my tickets"
}
