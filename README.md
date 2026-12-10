# BPW 2026 ticket upgrades

Holder and buyer upgrade page for Business Planning Workshop 2026. General or Gold to Platinum, paid on Shopify's checkout in a new tab.

Spec: [BPW 2026 ticket upgrades](https://minnectapp.atlassian.net/wiki/spaces/Minnect/pages/462716929/BPW+2026+ticket+upgrades) on Confluence. Working board: [docs/adr/BOARD.md](docs/adr/BOARD.md).

## Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sample mode is the default. Use code `000000`. Sample inboxes are listed on the email screen and in [ADR 0007](docs/adr/0007-sample-first.md). Every screen state is at `/preview/<state>` in dev.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Local server |
| `npm test` | Vitest, once |
| `npm run test:watch` | Vitest, watching |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | ESLint |
| `npm run build` | Typecheck and production build |
| `npm run build:staging` | Build against the staging API (`.env.staging`) |
| `npm run build:production` | Build against the production API (`.env.production`) |

## Branches and releases

- `staging`: push directly or merge PRs. No review needed.
- `production`: changes only through a pull request from `staging`. The PR needs the `verify` check green and one approval. Force pushes and deletion are blocked. Use a merge commit so `staging` and `production` stay in step.
- CI (`.github/workflows/ci.yml`) runs typecheck, lint, tests and both builds on every PR and on pushes to either branch.
- Merging does not deploy. Amplify is not connected to GitHub yet, so each branch is deployed by uploading its build.

## Layout

| Path | Role |
| --- | --- |
| `src/types.ts` | Shared types and pure helpers. Unit tested. |
| `src/services/` | Service layer. `live.ts` calls hubspot-microservice, `sample.ts` is the local mock, `upgrades.ts` picks one. |
| `src/flow/` | Flow state, polling, and browser storage. |
| `src/screens/` | One component per screen. |
| `src/components/` | Shared pieces. |
| `src/styles/` | Tokens and base styles. Component styles are CSS Modules next to the component. |

The BPW Shopify page is not in this repo.
