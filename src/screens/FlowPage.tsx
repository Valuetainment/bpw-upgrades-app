import { useUpgradeFlow, type Flow } from "../flow/useUpgradeFlow"
import { statusView } from "../types"
import { CodeScreen } from "./CodeScreen"
import { ConfirmScreen } from "./ConfirmScreen"
import { EmailScreen } from "./EmailScreen"
import { ProblemScreen } from "./ProblemScreen"
import { StatusScreen } from "./StatusScreen"
import { TicketsScreen } from "./TicketsScreen"

export const FlowPage = () => {
  const flow = useUpgradeFlow()
  return <CurrentScreen flow={flow} />
}

const CurrentScreen = ({ flow }: { flow: Flow }) => {
  const { phase, busy, polling, actions } = flow

  switch (phase.name) {
    case "email": {
      const { email, error } = phase
      return <EmailScreen key={`email-${email}`} email={email} error={error} busy={busy} onSubmit={actions.submitEmail} />
    }
    case "code": {
      const { email, error, sentAt } = phase
      return (
        <CodeScreen
          key={`code-${sentAt}`}
          email={email}
          error={error}
          busy={busy}
          sentAt={sentAt}
          onSubmit={actions.submitCode}
          onResend={actions.resendCode}
          onChangeEmail={actions.changeEmail}
        />
      )
    }
    case "tickets": {
      const { data, error } = phase
      return (
        <TicketsScreen data={data} error={error} busy={busy} onUpgrade={actions.chooseUpgrade} onSignOut={actions.signOut} />
      )
    }
    case "confirm": {
      const { ticket, error } = phase
      return (
        <ConfirmScreen
          ticket={ticket}
          error={error}
          busy={busy}
          onConfirm={actions.confirmCheckout}
          onBack={actions.backToTickets}
        />
      )
    }
    case "status": {
      const { request, popupBlocked, session } = phase
      const { snapshot, stalled, missing } = polling
      if (missing) {
        return (
          <ProblemScreen
            message="We couldn't find that upgrade."
            busy={busy}
            actionLabel="Back to my tickets"
            onRetry={actions.startAgain}
          />
        )
      }
      const testMode = snapshot?.testMode ?? request.testMode
      const checkoutUrl = snapshot?.checkoutUrl ?? request.checkoutUrl
      const view = statusView({
        status: snapshot?.status ?? null,
        testMode,
        popupBlocked,
        stalled,
        hasCheckoutUrl: Boolean(checkoutUrl),
      })
      return (
        <StatusScreen
          view={view}
          fromTicketType={snapshot?.fromTicketType || request.fromTicketType}
          toTicketType={snapshot?.toTicketType || request.toTicketType}
          testMode={testMode}
          checkoutUrl={checkoutUrl}
          signedIn={Boolean(session)}
          onReopen={actions.reopenCheckout}
          onOpened={actions.checkoutOpened}
          onCheckAgain={actions.checkAgain}
          onStartAgain={actions.startAgain}
          onBack={actions.backToTickets}
        />
      )
    }
    case "problem":
      return <ProblemScreen message={phase.message} busy={busy} onRetry={actions.retry} />
  }
}
