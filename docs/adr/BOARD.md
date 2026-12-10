# ADR board — BPW 2026 ticket upgrades

Working board for this repo. Decisions below are accepted. Build from them. The package on Confluence wins where an older note disagrees: [BPW 2026 ticket upgrades](https://minnectapp.atlassian.net/wiki/spaces/Minnect/pages/462716929/BPW+2026+ticket+upgrades).

The BPW Shopify page is not in this repository. Do not add a theme, a section, or the iframe here. This repo is the page that will later be embedded. Checkout, when the backend sends an address, opens on Shopify in a new tab.

Event: Business Planning Workshop 2026, Thursday 11 December 2026. Product owner: Fabian Borges.

## Accepted

| ADR | Decision | Code |
| --- | --- | --- |
| [0001](0001-standalone-page.md) | Standalone Vite + React page. This repo. Amplify later. | `src/` |
| [0002](0002-shopify-checkout-new-tab.md) | Card entry stays on Shopify, in a new tab. | `src/flow/useUpgradeFlow.ts` |
| [0003](0003-signin-and-storage.md) | Email code sign-in. Token in session storage. Open upgrade in local storage. | `src/flow/storage.ts` |
| [0004](0004-server-decides.md) | The page displays the ticket system. It never sends a price. | `src/services/live.ts` |
| [0005](0005-never-say-failed.md) | After payment, a problem is "our team is finishing this." | `statusView` in `src/types.ts` |
| [0006](0006-brand-and-screens.md) | Layout from the prototype screens. Brand from the logo files and the package tokens. | `src/styles/`, `src/assets/brand/` |
| [0007](0007-sample-first.md) | Local runs on sample responses until the three new routes exist. | `src/services/sample.ts` |

Code standards: arrow functions assigned to `const` (no `function` declarations), no nested ternaries, destructuring, an ES6 service layer, shared pure functions in `src/types.ts`, client-side rendering, CSS Modules with no inline styles in markup, and every timer, observer, and listener cleaned up on unmount.

## Build status

All front-end dev work is done against mocks. Remaining items need other people or live keys.

| Work | Status | Notes |
| --- | --- | --- |
| Batch 0: clean scaffold | Done | Starter files removed. Favicon is the BDC mark. |
| Batch 1: tooling and tokens | Done | React Router, Teko, Vitest + jsdom. `src/styles/tokens.css`, `base.css`, `.env.example`. |
| Batch 2: shell and shared components | Done | Header wordmark, footer, `Button`, `Card`, `TicketStub`, `TierChange`, `Banner`, `StatusSteps`, live region. |
| Batch 3: email and code | Done | Six-box code entry, paste fills all, 60s resend, focus on heading and on error. |
| Batch 4: tickets and confirm | Done | Matches `docs/reference/screens/`. Holder, unassigned, closed, empty, and down states. |
| Batch 5: status and polling | Done | Polling in `src/flow/poller.ts`. Every status path checked in the browser, plus reload recovery and popup blocked. |
| Batch 6: previews, tests, polish | Done | `/preview/:state` in dev only. 57 Vitest tests. Contrast checked. Preview code is not in the production build. |
| Height message `bpw-upgrades:height` | Done | `src/flow/useParentHeight.ts`. Only posts when framed. |
| Live client | Done, not run against staging | `src/services/live.ts`. Waiting on CORS and the three routes. |
| Shopify embed on the BPW page | Not this repo | The store page is edited in Shopify, after a staging URL exists. [DT-4681](https://minnectapp.atlassian.net/browse/DT-4681) |
| Amplify host and browser permission | Blocked | Dwayne. [DT-4680](https://minnectapp.atlassian.net/browse/DT-4680) |
| `GET /upgrades`, checkout, status | Blocked | Backend. [DT-4678](https://minnectapp.atlassian.net/browse/DT-4678) |
| Real Shopify checkout | Blocked | Casey installs the app. Until then checkout is test mode. |
| Storybook | Later, low priority | Prototype host and a mock stand-in for the Shopify page. Wrapper HTML and CSS come from you. |

## To confirm with the backend

The page assumes these fields. If staging differs, the change is in `src/services/live.ts`.

| Route | Assumption |
| --- | --- |
| `POST /verify-otp` | Success body has `accessToken` and `email`. `expiresInSeconds` is optional (defaults to 30 minutes). |
| `POST /upgrades/checkout` | Body has `requestId` and `statusToken`. `testMode: true` and no `checkoutUrl` in proof mode. |
| Errors | JSON `{ "error": "<code>" }` with the codes in Confluence section 6. Unknown codes fall back by HTTP status. |

## Open questions

Defaults from the package. Change the page if Fabian answers.

| # | Question | Default in this build |
| --- | --- | --- |
| Q1 | Support contact | `support@valuetainment.com` (`VITE_SUPPORT_EMAIL`) |
| Q2 | Tax wording | `$697 + tax where applicable` |
| Q3 | When the page opens | Always deployed. The backend switch closes it. |
| Q4 | Holder display | First name and last initial, as in "Maria G." |

## Settings for local testing

Put these in `.env.local` (see `.env.example`). The browser holds no secret.

| Setting | Now | For staging |
| --- | --- | --- |
| `VITE_DATA_SOURCE` | `sample` | `live` |
| `VITE_API_BASE_URL` | empty | hubspot-microservice staging base URL |
| `VITE_UPGRADE_SLUG` | `bpw-2026-upgrade` | same |
| `VITE_SUPPORT_EMAIL` | `support@valuetainment.com` | Fabian's answer to Q1 |

Needed from others before live testing: `http://localhost:5173` and the Amplify address on the allowed-callers list (Dwayne), the three routes live on staging (backend), and Fabian's staging test emails.

## How to run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sample mode is the default. On the email screen, open "Local sample inboxes" for the addresses and use code `000000`. Every state is also at `http://localhost:5173/preview/<state>` in dev; the names are in [0006](0006-brand-and-screens.md).
