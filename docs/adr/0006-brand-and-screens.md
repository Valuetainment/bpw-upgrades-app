# 0006. Brand and screens

Status: Accepted for this build (Fabian Borges, 10 December 2026, brand pass)

Layout, wording, and states follow the prototype screens and Confluence section 7. Colour, type, and the header logo follow the Bet-David Consulting brand.

Screens in this repo:

- [Email](../reference/screens/01-email.png)
- [Tickets](../reference/screens/03-tickets.png)
- [Confirm, held by someone else](../reference/screens/04-confirm-held-by-other.png)
- [Done](../reference/screens/05-done.png)

The dark prototype bar in those pictures is not part of the product. In local dev, `/preview/<state>` shows one state with a dev-only bar: `email`, `code`, `code-error`, `tickets`, `empty`, `closed`, `down`, `confirm-you`, `confirm-other`, `confirm-open`, `waiting`, `popup`, `paid`, `done`, `done-test`, `staff`, `expired`, `undone`, `still`. The preview route is left out of production builds.

Brand files:

- `src/assets/brand/bdc-wordmark-light.png` — header on this light page
- `src/assets/brand/bdc-wordmark-dark.png` — for a black background
- `src/assets/brand/bdc-mark.png` — stacked mark

Tokens from the package: red `#c00004` (hover `#9a0003`), ink `#16181f`, paper `#f4f5f7`, line `#e3e5ea`, muted `#6b7080`. Body is Inter. Headings are Teko, matching the live BPW upgrade page (decided 10 December). Both are self-hosted, Latin subset only.

Last year's Shopify page is a landing layout, not this app. The template is kept at [bpw25-page.template.json](../reference/bpw25-page.template.json). Its primary red is `#d80308`. This page uses the package token `#c00004`.

The live General → Platinum landing is [upgrade-general](https://bpw.betdavidconsulting.com/pages/upgrade-general). Its card CSS is stored in [upgrade-general.css](../reference/upgrade-general.css). Body type is Inter. Display type on that landing is Teko, not Kurdis. The card is a blue campaign layout (`#071A2D` to `#0050DB`). Theme red `#d80308` still comes from `btp.css`. Do not copy that landing into this app. The Shopify page is not in this repo.

Where a screenshot and section 7 use different words, the screenshot string is used for the four attached screens (for example "Already Platinum — nothing to upgrade"). Other states use section 7.
