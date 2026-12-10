import { classes } from "../types"
import styles from "./StatusSteps.module.css"

export type Step = {
  label: string
  done: boolean
}

export const StatusSteps = ({ steps }: { steps: Step[] }) => {
  return (
    <ol className={styles.steps}>
      {steps.map(({ label, done }) => (
        <li key={label} className={classes(styles.step, done && styles.done)}>
          <span className={styles.dot} aria-hidden="true" />
          <span>{label}</span>
          <span className="visually-hidden">{done ? ", done" : ", not yet"}</span>
        </li>
      ))}
    </ol>
  )
}
