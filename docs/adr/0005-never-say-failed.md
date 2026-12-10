# 0005. Never say failed after payment

Status: Accepted

`FAILED` and `REFUND_NEEDED` render as "We've got your payment." The word "failed" is not shown. The ticket system has a staff path for every paid request.

`EXPIRED` says nothing was charged. `REVERSING` and `REVERSED` say the team undid the upgrade.

Polling is every 3 seconds while the tab is visible, every 15 seconds while it is hidden, and backs off up to 30 seconds on a network error. One failed check does not replace the status screen. After 20 minutes still on `CHECKOUT_CREATED`, polling stops and the page shows "Still waiting for payment."

Source: Confluence section 3.4.
