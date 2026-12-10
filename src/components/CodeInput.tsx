import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react"
import { digitsOnly, replaceTyped } from "../types"
import styles from "./CodeInput.module.css"

export const CODE_LENGTH = 6

type CodeInputProps = {
  value: string
  invalid: boolean
  onChange: (value: string) => void
}

export const CodeInput = ({ value, invalid, onChange }: CodeInputProps) => {
  const boxes = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length: CODE_LENGTH }, (_, index) => value[index] ?? "")

  const focusBox = (index: number) => {
    const target = boxes.current[Math.max(0, Math.min(index, CODE_LENGTH - 1))]
    target?.focus()
    target?.select()
  }

  const setDigit = (index: number, raw: string) => {
    const typed = replaceTyped(digitsOnly(raw), digits[index])
    if (!typed) return
    const next = [...digits]
    typed
      .slice(0, CODE_LENGTH - index)
      .split("")
      .forEach((digit, offset) => {
        next[index + offset] = digit
      })
    onChange(next.join(""))
    focusBox(index + typed.length)
  }

  useEffect(() => {
    const [first] = boxes.current
    first?.focus()
    first?.select()
  }, [invalid])

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    const { key } = event
    if (key === "Backspace" && !digits[index]) {
      event.preventDefault()
      const next = [...digits]
      next[index - 1] = ""
      onChange(next.join(""))
      focusBox(index - 1)
      return
    }
    if (key === "ArrowLeft") focusBox(index - 1)
    if (key === "ArrowRight") focusBox(index + 1)
  }

  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    const pasted = digitsOnly(event.clipboardData.getData("text")).slice(0, CODE_LENGTH)
    if (!pasted) return
    event.preventDefault()
    onChange(pasted)
    focusBox(pasted.length)
  }

  return (
    <div className={styles.boxes} role="group" aria-label="6-digit code" onPaste={onPaste}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            boxes.current[index] = node
          }}
          className={styles.box}
          value={digit}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={CODE_LENGTH}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={invalid || undefined}
          onChange={({ target }) => setDigit(index, target.value)}
          onKeyDown={onKeyDown(index)}
          onFocus={({ target }) => target.select()}
        />
      ))}
    </div>
  )
}
