# Divitech Jyotish Platform

Modular Next.js + TypeScript + Tailwind monorepo for **Divitech Technologies Private Limited** (`divitech.in`, `support@cashngifts.in`).

> **Cultural & Reflective Disclaimer:** Numerology and Vedic astrology outputs on this platform are deterministic, traditional symbolic frameworks intended strictly for cultural, educational, and reflective exploration. They are **never** medical, psychological, scientific, legal, or financial/investment advice.

## Repository Layout

```text
divitech-jyotish-platform/
├── apps/web/                         # Next.js App Router (output: 'export' for GitHub Pages)
├── packages/
│   ├── core-engines/numerology/      # Indian, Chaldean (9 unassigned), Pythagorean (Master 11/22/33),
│   │                                 # 9-year Personal Year cycle, 9×9 compatibility scorer + traces
│   ├── data/                         # Versioned JSON rule packs for jsDelivr + en/bn/hi i18n bundles
│   └── db/schema.sql                 # PostgreSQL DDL (profiles, results, audit_logs) for Cloud Run
├── cloudflare-worker/
│   ├── gemini-proxy.ts               # Free-tier Gemini proxy (consent-gated, CORS allowlist, secret key)
│   └── wrangler.toml.example
├── tests/numerology.test.ts          # Deterministic engine tests (1994-08-29 → Mulank 2/29, Bhagyank 6/42)
└── .github/workflows/deploy-pages.yml
```

## Quick Start

Requires Node.js >= 20 and pnpm >= 9.

```bash
pnpm install
pnpm test
pnpm run typecheck
pnpm run build:pages
```

Static output is generated in `apps/web/out/` with `public/.nojekyll` preserved for GitHub Pages.

## Environment Variables (Static-Safe Public Vars Only)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | Optional sub-path for GitHub Pages project URLs (e.g. `/divitech-jyotish-platform`). Leave empty for custom domains (`CNAME`). |
| `NEXT_PUBLIC_JSDELIVR_BASE` | Optional jsDelivr base URL pointing to `packages/data` (e.g. `https://cdn.jsdelivr.net/gh/<org>/divitech-jyotish-platform@v1.0.0/packages/data`). Falls back automatically to bundled local packs. |
| `NEXT_PUBLIC_GEMINI_PROXY_URL` | Optional deployed Cloudflare Worker URL for the consent-gated AI Advisor. No Gemini API keys are ever placed in client bundles. |

## GitHub Pages Deployment & Custom Domain

1. Push to `main` (`.github/workflows/deploy-pages.yml` runs tests, typechecks, builds static export, and deploys `apps/web/out`).
2. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. For a custom domain (e.g. `jyotish.divitech.in`), copy `CNAME.example` to `apps/web/public/CNAME` with your domain name and configure DNS `CNAME` to `<org>.github.io`.

## Cloudflare Worker Gemini Proxy (Optional Free-Tier AI Routing)

```bash
cd cloudflare-worker
cp wrangler.toml.example wrangler.toml
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

Then set `NEXT_PUBLIC_GEMINI_PROXY_URL` as a GitHub Actions repository variable (or paste it in the UI inside the **AI Advisor** tab).

## Future Node / Cloud Run Expansion

Apply `packages/db/schema.sql` to PostgreSQL to persist user `profiles`, pinned `results` (with `rule_pack_version` and full JSONB calculation traces), and `audit_logs` (consent grants/revocations, vault exports/imports, and AI proxy calls).
