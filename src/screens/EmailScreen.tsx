import { useState, type FormEvent } from "react"
import { Banner } from "../components/Banner"
import { Button } from "../components/Button"
import { Card } from "../components/Card"
import { Screen } from "../components/Screen"
import { dataSource } from "../config"
import { SAMPLE_INBOXES } from "../services/sample"
import { looksLikeEmail } from "../types"
import styles from "./Form.module.css"

type EmailScreenProps = {
  email: string
  error: string | null
  busy: boolean
  onSubmit: (email: string) => void
}

const INVALID = "Enter the email on your ticket or order."

export const EmailScreen = ({ email, error, busy, onSubmit }: EmailScreenProps) => {
  const [value, setValue] = useState(email)
  const [invalid, setInvalid] = useState(false)
  const message = invalid ? INVALID : error

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!looksLikeEmail(value)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    onSubmit(value)
  }

  return (
    <Screen
      title="Upgrade your BPW 2026 ticket"
      lead="Enter the email on your ticket or order. We'll send you a 6-digit code."
    >
      <Card>
        <form className={styles.form} onSubmit={submit} noValidate>
          {message && <Banner tone="error">{message}</Banner>}
          <label className={styles.label} htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className={styles.input}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={value}
            aria-invalid={Boolean(message) || undefined}
            onChange={({ target }) => setValue(target.value)}
            required
          />
          <Button type="submit" busy={busy}>
            Send code
          </Button>
          <p className={styles.hint}>Upgrades: General to Platinum $697 · Gold to Platinum $497</p>
        </form>
      </Card>
      {dataSource === "sample" && <SampleInboxes onPick={setValue} />}
    </Screen>
  )
}

const SampleInboxes = ({ onPick }: { onPick: (email: string) => void }) => {
  return (
    <details className={styles.samples}>
      <summary>Local sample inboxes (code 000000)</summary>
      <ul className={styles.sampleList}>
        {SAMPLE_INBOXES.map(({ email, detail }) => (
          <li key={email}>
            <button type="button" className={styles.sampleButton} onClick={() => onPick(email)}>
              {email}
            </button>
            <span className={styles.sampleDetail}>{detail}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
