# Train Search

Next.js + TypeScript + Ant Design train search & booking flow.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to `/search`.

## What was implemented

- **`/search`** — city/date/budget form, syncs to URL query params (shareable, prefills from URL).
- **`/search/results`** — server-fetched train list, sort by price, pagination, client-side budget filter, save-for-later (pinned to top), back to search.
- **`/trains/[id]`** — train details + booking (seat count), 409/sold-out handling, accurate seat count after booking, 404 for bad ids.
- **Save for later** — localStorage, no backend accounts yet.
- **Resilience** — loading states for all navigation, friendly retry UI on API errors instead of a broken page.
- **Responsive** — mobile-first list/form layout.
- **"Reset demo data" button** — calls `POST /reset` for easy retesting.
- **API layer** (`src/api`) — one typed file per endpoint, shared fetch/error handling.

## What was not implemented and why

- **Accounts / cross-device sync** — the brief itself defers this to next quarter with no backend support today, so "save for later" is local-only (`localStorage`) instead.
- **Automated tests** — not called out by the brief; with an 8h budget, time went into the working slice, verified manually (typecheck/lint/build + direct API checks).
- **Pixel-perfect design / animations** — explicitly listed as not expected.
- **Known gap, left as-is**: in production, `notFound()`/`redirect()` on `/trains/[id]` and `/search/results` return HTTP 200 instead of 404/307, because `@ant-design/nextjs-registry` forces streaming SSR (to inject Ant Design's CSS) and the status is committed before those calls resolve. This works against the brief's indexability goal for those specific edge cases; fixing it means dropping that style-registry approach or restructuring the checks — bigger than this timebox.

## Assumptions

- **`GET /trains` has no price filter**, though the brief's flow requires a max-budget step — filtering happens client-side on the page of results already returned, so `total`/pagination reflect the unfiltered set.
- **`from`/`to` match station names** (e.g. "Berlin"), not the `/stations` dictionary key or `code` — confirmed by testing the live API.
- **Route structure** (`/search` → `/search/results` → `/trains/[id]`) isn't prescribed by the brief — chosen so each step is its own shareable URL.

## AI agent logs

[`AI_LOG.md`](./AI_LOG.md) — full, unedited export of the Claude Code sessions this project was built in (tool calls/results collapsed into `<details>` blocks for readability, nothing removed).
