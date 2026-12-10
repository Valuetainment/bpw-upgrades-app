import { Banner } from "../components/Banner"
import { Button } from "../components/Button"
import { Screen } from "../components/Screen"

type ProblemScreenProps = {
  message: string
  busy: boolean
  actionLabel?: string
  onRetry: () => void
}

export const ProblemScreen = ({ message, busy, actionLabel = "Retry", onRetry }: ProblemScreenProps) => {
  return (
    <Screen title="Something needs a retry">
      <Banner tone="error">{message}</Banner>
      <Button busy={busy} onClick={onRetry}>
        {actionLabel}
      </Button>
    </Screen>
  )
}
