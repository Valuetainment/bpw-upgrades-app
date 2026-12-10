import { useEffect, useState, type FormEvent } from "react"
import { Banner } from "../components/Banner"
import { Button } from "../components/Button"
import { Card } from "../components/Card"
import { CODE_LENGTH, CodeInput } from "../components/CodeInput"
import { Screen } from "../components/Screen"
import { secondsLeft } from "../types"
import styles from "./Form.module.css"

type CodeScreenProps = {
  email: string
  error: string | null
  busy: boolean
  sentAt: number
  onSubmit: (code: string) => void
  onResend: () => void
  onChangeEmail: () => void
}

const useSecondsLeft = (sentAt: number): number => {
  const [now, setNow] = useState(() => Date.now())
  const left = secondsLeft(sentAt, now)

  useEffect(() => {
    if (left === 0) return
    const timer = window.setTimeout(() => setNow(Date.now()), 1000)
    return () => window.clearTimeout(timer)
  }, [left])

  return left
}

export const CodeScreen = ({ email, error, busy, sentAt, onSubmit, onResend, onChangeEmail }: CodeScreenProps) => {
  const [code, setCode] = useState("")
  const wait = useSecondsLeft(sentAt)
  const complete = code.length === CODE_LENGTH

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (complete) onSubmit(code)
  }

  return (
    <Screen
      title="Check your email"
      lead={`If ${email} has a BPW 2026 ticket, we sent a 6-digit code. It expires in 10 minutes.`}
    >
      <Card>
        <form className={styles.form} onSubmit={submit} noValidate>
          {error && <Banner tone="error">{error}</Banner>}
          <CodeInput value={code} invalid={Boolean(error)} onChange={setCode} />
          <Button type="submit" busy={busy} disabled={!complete}>
            Continue
          </Button>
          <div className={styles.links}>
            <Button variant="link" onClick={onResend} disabled={wait > 0 || busy}>
              {resendLabel(wait)}
            </Button>
            <Button variant="link" onClick={onChangeEmail} disabled={busy}>
              Use a different email
            </Button>
          </div>
        </form>
      </Card>
    </Screen>
  )
}

const resendLabel = (wait: number): string => {
  if (wait > 0) return `Resend code in ${wait}s`
  return "Resend code"
}
