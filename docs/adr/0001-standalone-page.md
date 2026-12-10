# 0001. Standalone upgrades page

Status: Accepted (Fabian Borges, 9 December 2026)

The upgrades page is its own web app, `bpw-upgrades-app`, Vite + React + TypeScript. It is embedded on the BPW Shopify page and also opened directly from a QR code. It is not a Shopify theme section and not a feature inside the quiz builder.

The page talks only to hubspot-microservice, slug `bpw-2026-upgrade`. That service holds the key to ticketing-service. The browser holds no secret.

Hosting on Amplify, with the staging address allowed to call the service, is handled separately by Rakeem and is not in this repo yet.

The BPW Shopify page is also not in this repo. This app does not ship a theme or the iframe snippet. It posts `bpw-upgrades:height` so a store page can resize the frame later. Opened on its own, that message is unused.

Source: Confluence sections 3 and 4.
