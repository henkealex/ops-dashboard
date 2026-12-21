# Ops Command Center

A calm, dual-mode operations dashboard and client portal for small studios and solo builders.

**Live Demo:** [demo.alexhenke.com](https://demo.alexhenke.com) *(runs 100% client-side with sample data — no login required)*

---

## Why this exists

Most project tools drown operators and clients in boards, notifications, and nested threads. Ops Command Center reduces every project to **one-sentence workstreams**, explicit **waiting-on-client** handoffs, and a **cash-only revenue ledger** separated from unpaid pipeline.

## Features

- **Operator & Client Portal views** — Switch roles in one click to preview the isolated client portal.
- **One-sentence workstreams** — Keep internal notes private while exposing only what the client needs to approve.
- **Waiting queue & blockers** — Surfaces the single most important item needing attention first.
- **Cash vs. pipeline revenue view** — Monthly bar chart, client breakdown, and quick payment entry without mixing unpaid pipeline into revenue.
- **Instant client-side demo** — Persisted in `localStorage` with one-click reset.
- **Keyboard-first search** — Press `⌘K` / `Ctrl+K` to jump across clients, projects, and workstreams.

## Tech Stack

- **React 19** + **TypeScript 5**
- **Vite 8** + **Tailwind CSS v4**
- **TanStack Router** (static SPA, zero SSR overhead)
- **Cloudflare Pages** ready (`npm run build` outputs static `dist/`)

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run typecheck
npm run build
npm run preview
```

## Architecture

```
src/
├── main.tsx                  # Router bootstrap & typography
├── styles.css                # Editorial design tokens & responsive layout
├── routes/                   # TanStack Router static routes
├── components/
│   ├── lage-app.tsx          # App shell, navigation, role switcher
│   ├── lage-home.tsx         # Overview, Clients, Projects, Workstreams, Revenue
│   ├── lage-project.tsx      # Workstream rail, visibility toggles, client replies
│   └── lage-onboard.tsx      # Client onboarding & invite link generator
└── lib/lage/
    ├── types.ts              # Core domain models
    ├── format.ts             # Currency, dates, status labels
    └── api.ts                # LocalStorage-backed reactive demo store
```

## Built with Grok

Designed, iterated, and shipped with **Grok** and **Grok Bot** — from initial domain modeling and editorial UI system to strict client-portal isolation and static Cloudflare Pages deployment.

## License

[MIT](./LICENSE) © 2026 Alex Henke
