# 0007. Sample data first

Status: Accepted for local and for the 10 December proof

`npm run dev` uses the sample client. No network. Set `VITE_DATA_SOURCE=live` and `VITE_API_BASE_URL` to call hubspot-microservice at `/api/v1/quizzes/bpw-2026-upgrade`.

Code `000000` is the only sample code. Anything else is invalid. Routes A1 and A2 share a limit of 5 calls per 15 minutes, so about two sign-ins. The limit is kept in memory; reload the page to reset it.

Sample upgrades are stored in `localStorage` under `bpw-upgrades.sample-store`, so close-and-reopen works locally. Clear site data to reset the sample.

| Email | What you get |
| --- | --- |
| `holder@test.com` | One General ticket you hold, $697. Checkout is test mode and moves to Done. |
| `buyer@test.com` | The six-ticket prototype list. |
| `progress@test.com` | One upgrade already in progress. |
| `closed@test.com` | Upgrades closed. |
| `none@test.com` | No tickets. |
| `down@test.com` | Ticket system unavailable after sign-in. |
| `pay@test.com` | Sample checkout tab, then Waiting. |
| `fail@test.com` | Staff finishing. |
| `expire@test.com` | Checkout expired. |
| `undo@test.com` | Upgrade undone. |
| `stuck@test.com` | Still waiting for payment. |
| `vip@test.com` | No upgrade for this tier. |

`buyer@test.com` adds the in-progress row from the tickets screenshot so that screen matches the picture. The Confluence sample list has five rows. The sixth is a local fixture.

Source: Confluence section 6, "Sample data for building now."
