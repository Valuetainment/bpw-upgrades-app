# 0002. Shopify checkout in a new tab

Status: Accepted (Fabian Borges, 9 December 2026)

The person pays on Shopify's hosted checkout. This page has no card field. Checkout opens with `window.open` from the confirm click. If the browser blocks the tab, the page shows "Open secure checkout" with the same address.

A new tab keeps this page alive so it can poll status. Checkout is not iframed.

Until the Shopify app is installed, checkout runs in test mode: no address, no new tab, and the label `TEST MODE — no payment taken`.

This repo does not contain the Shopify store. `pay@test.com` opens a local stand-in tab so the waiting screen can be tried. That file is not the BPW page and it does not take a card.

Source: Confluence sections 3.5, 4, and 6 (A4 proof test mode).
