import { classes, tierClass } from "../types"
import styles from "./TierChange.module.css"

type TierChangeProps = {
  from: string
  to: string
}

export const TierChange = ({ from, to }: TierChangeProps) => {
  return (
    <p className={styles.change} aria-label={`${from} to ${to}`}>
      <span className={classes(styles.chip, styles[tierClass(from)])}>{from}</span>
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
      <span className={classes(styles.chip, styles[tierClass(to)], styles.arrive)}>{to}</span>
    </p>
  )
}
