# 0003. Sign-in and what the browser stores

Status: Accepted

Sign-in reuses email plus a 6-digit code through `bpw-2026-upgrade`. The code lasts 10 minutes. The sign-in lasts 30 minutes. The same "we sent a code" line is shown whether or not the email has a ticket.

The access token lives in `sessionStorage` only. It is never put in the address or in `localStorage`.

The open upgrade (`requestId`, `statusToken`, checkout address) lives in `localStorage`, so a person who closes the tab still lands on status. Status itself is authorized by the status token, not the sign-in. The saved upgrade is cleared after a final status has been shown once.

A return address `?r=<requestId>&t=<statusToken>` also opens status.

Source: Confluence sections 3.3, 3.6, and the state diagram.
