import type { ReactNode } from "react"
import { Link, useParams } from "react-router"
import { prototypeTickets } from "../services/sample"
import { REACH, type StatusView, type Ticket, type UpgradesResponse } from "../types"
import { CodeScreen } from "./CodeScreen"
import { ConfirmScreen } from "./ConfirmScreen"
import { EmailScreen } from "./EmailScreen"
import { ProblemScreen } from "./ProblemScreen"
import { StatusScreen } from "./StatusScreen"
import { TicketsScreen } from "./TicketsScreen"
import styles from "./PreviewPage.module.css"

const noop = () => {}
const EMAIL = "raj@example.com"
const CHECKOUT = "/sample-checkout.html"

const tickets = prototypeTickets()
const [heldByOther, , goldYours] = tickets

const listOf = (overrides: Partial<UpgradesResponse> = {}): UpgradesResponse => ({
  email: EMAIL,
  eventName: "Business Planning Workshop 2026",
  salesOpen: true,
  tickets,
  ...overrides,
})

const closedTickets: Ticket[] = tickets.map((ticket) => ({
  ...ticket,
  upgrade: { state: "UNAVAILABLE", reason: "CLOSED" },
}))

const status = (view: StatusView, from = "General", extra: { testMode?: boolean; url?: string | null } = {}) => {
  const { testMode = false, url = CHECKOUT } = extra
  return (
    <StatusScreen
      view={view}
      fromTicketType={from}
      toTicketType="Platinum"
      testMode={testMode}
      checkoutUrl={url}
      signedIn
      onReopen={noop}
      onOpened={noop}
      onCheckAgain={noop}
      onStartAgain={noop}
      onBack={noop}
    />
  )
}

const ticketList = (data: UpgradesResponse, error: string | null = null) => (
  <TicketsScreen data={data} error={error} busy={false} onUpgrade={noop} onSignOut={noop} />
)

const confirm = (ticket: Ticket) => (
  <ConfirmScreen ticket={ticket} error={null} busy={false} onConfirm={noop} onBack={noop} />
)

const code = (error: string | null) => (
  <CodeScreen
    email={EMAIL}
    error={error}
    busy={false}
    sentAt={Date.now()}
    onSubmit={noop}
    onResend={noop}
    onChangeEmail={noop}
  />
)

const unassigned: Ticket = { ...heldByOther, ticketId: "preview-open", holder: null }

const PREVIEWS: Record<string, () => ReactNode> = {
  email: () => <EmailScreen email={EMAIL} error={null} busy={false} onSubmit={noop} />,
  code: () => code(null),
  "code-error": () => code("That code is wrong or has expired."),
  tickets: () => ticketList(listOf()),
  empty: () => ticketList(listOf({ tickets: [] })),
  closed: () => ticketList(listOf({ salesOpen: false, tickets: closedTickets })),
  down: () => <ProblemScreen message={REACH} busy={false} onRetry={noop} />,
  "confirm-you": () => confirm(goldYours),
  "confirm-other": () => confirm(heldByOther),
  "confirm-open": () => confirm(unassigned),
  waiting: () => status("waiting"),
  popup: () => status("popup"),
  paid: () => status("paid"),
  done: () => status("done", "Gold"),
  "done-test": () => status("done", "General", { testMode: true, url: null }),
  staff: () => status("staff"),
  expired: () => status("expired"),
  undone: () => status("undone"),
  still: () => status("still"),
}

const PREVIEW_NAMES = Object.keys(PREVIEWS)

const PreviewNav = ({ current }: { current?: string }) => (
  <nav className={styles.bar} aria-label="Preview states (dev only)">
    <span className={styles.label}>Preview</span>
    {PREVIEW_NAMES.map((name) => (
      <Link key={name} to={`/preview/${name}`} className={styles.link} aria-current={name === current || undefined}>
        {name}
      </Link>
    ))}
  </nav>
)

const PreviewPage = () => {
  const { state = "" } = useParams()
  const render = PREVIEWS[state]

  return (
    <div className={styles.page}>
      <PreviewNav current={state} />
      {render && <div key={state}>{render()}</div>}
      {!render && <p className={styles.pick}>Pick a state above.</p>}
    </div>
  )
}

export default PreviewPage
