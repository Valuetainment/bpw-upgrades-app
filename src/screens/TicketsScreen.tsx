import { Banner } from "../components/Banner"
import { Button } from "../components/Button"
import { Screen } from "../components/Screen"
import { TicketStub } from "../components/TicketStub"
import { supportEmail } from "../config"
import { holderLine, unavailableLine, upgradeButtonLabel, type Ticket, type UpgradesResponse } from "../types"
import styles from "./TicketsScreen.module.css"

type TicketsScreenProps = {
  data: UpgradesResponse
  error: string | null
  busy: boolean
  onUpgrade: (ticketId: string) => void
  onSignOut: () => void
}

export const TicketsScreen = ({ data, error, busy, onUpgrade, onSignOut }: TicketsScreenProps) => {
  const { email, salesOpen, tickets } = data

  const signedIn = (
    <p className={styles.signedIn}>
      Signed in as {email} ·{" "}
      <Button variant="link" onClick={onSignOut}>
        Sign out
      </Button>
    </p>
  )

  return (
    <Screen title="Your BPW 2026 tickets" lead={signedIn}>
      {error && <Banner tone="error">{error}</Banner>}
      {!salesOpen && <Banner tone="warn">Upgrades are closed right now. Your tickets are unchanged.</Banner>}
      {tickets.length === 0 && <EmptyTickets />}
      <ul className={styles.list}>
        {tickets.map((ticket) => (
          <li key={ticket.ticketId}>
            <TicketStub ticketType={ticket.ticketType} isYou={Boolean(ticket.holder?.isYou)} holder={holderLine(ticket)}>
              <TicketAction ticket={ticket} busy={busy} salesOpen={salesOpen} onUpgrade={onUpgrade} />
            </TicketStub>
          </li>
        ))}
      </ul>
    </Screen>
  )
}

type TicketActionProps = {
  ticket: Ticket
  busy: boolean
  salesOpen: boolean
  onUpgrade: (ticketId: string) => void
}

const TicketAction = ({ ticket, busy, salesOpen, onUpgrade }: TicketActionProps) => {
  const { ticketId, upgrade } = ticket

  if (upgrade.state === "AVAILABLE" && salesOpen) {
    return (
      <Button onClick={() => onUpgrade(ticketId)} disabled={busy}>
        {upgradeButtonLabel(upgrade.priceCents)}
      </Button>
    )
  }

  if (upgrade.state === "IN_PROGRESS") {
    return (
      <p className={styles.note}>
        <span>Upgrade in progress</span>
        <Button variant="link" onClick={() => onUpgrade(ticketId)} disabled={busy}>
          See status
        </Button>
      </p>
    )
  }

  if (upgrade.state === "UNAVAILABLE" && upgrade.reason !== "CLOSED") {
    return <p className={styles.note}>{unavailableLine(upgrade.reason)}</p>
  }

  return null
}

const EmptyTickets = () => {
  return (
    <Banner tone="info">
      We couldn&apos;t find a BPW 2026 ticket for this email. Try the email you used to buy, or contact{" "}
      <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
    </Banner>
  )
}
