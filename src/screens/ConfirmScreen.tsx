import { Banner } from "../components/Banner"
import { Button } from "../components/Button"
import { Card } from "../components/Card"
import { Screen } from "../components/Screen"
import { TierChange } from "../components/TierChange"
import { confirmNote, formatDollars, holderName, type Ticket } from "../types"
import styles from "./ConfirmScreen.module.css"

type ConfirmScreenProps = {
  ticket: Ticket
  error: string | null
  busy: boolean
  onConfirm: () => void
  onBack: () => void
}

const WHAT_HAPPENS =
  "Your ticket changes to Platinum within a minute of payment. Use the same email to join Zoom. No new ticket email is sent."

export const ConfirmScreen = ({ ticket, error, busy, onConfirm, onBack }: ConfirmScreenProps) => {
  const { ticketType, upgrade } = ticket
  if (upgrade.state !== "AVAILABLE") return null
  const { toTicketType, priceCents } = upgrade
  const note = confirmNote(ticket)

  return (
    <Screen title="Confirm your upgrade">
      <Card>
        {error && <Banner tone="error">{error}</Banner>}
        <TierChange from={ticketType} to={toTicketType} />
        <dl className={styles.rows}>
          <dt>Ticket held by</dt>
          <dd>{holderName(ticket)}</dd>
          <dt>Price</dt>
          <dd>
            <strong className={styles.price}>{formatDollars(priceCents)}</strong>{" "}
            <span className={styles.tax}>+ tax where applicable</span>
          </dd>
          <dt>What happens</dt>
          <dd>{WHAT_HAPPENS}</dd>
        </dl>
        {note && <Banner tone="info">{note}</Banner>}
        <div className={styles.actions}>
          <Button busy={busy} onClick={onConfirm}>
            Continue to secure checkout
          </Button>
          <Button variant="secondary" onClick={onBack} disabled={busy}>
            Back
          </Button>
        </div>
        <p className={styles.small}>You&apos;ll pay on Shopify&apos;s secure checkout in a new tab. We never see your card.</p>
      </Card>
    </Screen>
  )
}
