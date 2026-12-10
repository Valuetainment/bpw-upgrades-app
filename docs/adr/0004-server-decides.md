# 0004. The ticket system decides

Status: Accepted

The page never sends a price, a tier, or a decision about who may upgrade. It sends `ticketId` and `offerId`. Prices, eligibility, one-open-upgrade-per-ticket, and the closed switch all come back from the service.

Buttons render only for `upgrade.state === "AVAILABLE"`. One checkout is one ticket. A second click returns the same checkout.

Holder and buyer can both upgrade. The new ticket stays with the current holder. Unassigned stays unassigned. The confirm screen says which.

Source: Confluence rules R1–R8 and route A4.
