# Mise

Mise helps businesses keep documents organized and their workforce informed.

This repository is a **pnpm monorepo** with three main packages:

| Package | Path | Role |
| --- | --- | --- |
| `@mise/cms` | `apps/cms` | Payload CMS, REST/GraphQL API, admin panel, and marketing site |
| `@mise/mobile` | `apps/mobile` | Expo (React Native) employee app — native + `react-native-web` dashboard |
| `@mise/shared` | `packages/shared` | Shared API client + auth helpers used by the apps |

## Product surfaces

- **Marketing** — public site in `apps/cms` via Next.js `src/app/(frontend)`
- **Admin** — Payload admin for managers / Mise operators (`/admin`)
- **Employee app** — Expo app for restaurant workers on phone (priority) and web (`app.mise.com` or white-label `app.<restaurant-group>.com`)

Employees authenticate as Payload `users`. Offline support is not required yet.

## Quick start

```bash
pnpm install

# CMS + marketing (http://localhost:3000)
cp apps/cms/.env.example apps/cms/.env
# set DATABASE_URL + PAYLOAD_SECRET
pnpm dev:cms

# Employee app (Expo)
cp apps/mobile/.env.example apps/mobile/.env
pnpm dev:mobile        # native / Expo Go
pnpm dev:mobile:web    # react-native-web dashboard
```

Root scripts:

```bash
pnpm dev            # alias for CMS
pnpm build          # shared typecheck + CMS build
pnpm lint
pnpm test:int
pnpm generate:types
```

## Architecture notes

- **Mobile-first employee experience** — Expo Router screens live in `apps/mobile/src/app`. The same UI runs on iOS/Android and web via `react-native-web`.
- **CMS stays Next + Payload** — marketing SEO and the Payload admin panel remain in `@mise/cms`.
- **Shared API layer** — `@mise/shared` wraps Payload login / logout / me so native and web use one client.
- **Custom domains** — `apps/mobile/src/lib/tenant.ts` reads the web hostname so branding can later map `app.restaurant-group.com` to a Group. Native builds stay on the Mise brand until Group branding is wired from the API.
- **CORS** — `@mise/cms` allows local Expo origins by default; add production hosts with `PAYLOAD_CORS_ORIGINS`.

## Deploying the CMS to Vercel

The Next/Payload app lives in `apps/cms`, so the Vercel project **Root Directory** must be `apps/cms` (not the repo root). Otherwise Vercel reports `NEXT_NO_VERSION` because the root `package.json` has no `next` dependency.

1. Open the [mise project](https://vercel.com/jake-grellas-projects/mise) → **Settings** → **Build and Deployment**
2. Set **Root Directory** to `apps/cms`
3. Leave **Include files outside the root directory** enabled so the pnpm workspace / `@mise/shared` resolve
4. Redeploy the latest commit

Framework preset should stay **Next.js**. Install/build commands can remain the defaults once the root directory is set.

## Technology

- [Payload CMS](https://payloadcms.com) + Next.js + Postgres
- [Expo](https://expo.dev) / React Native / react-native-web
- pnpm workspaces
- Vercel (CMS); Expo web / EAS for the employee app (hosting TBD)

## Domain model (CMS)

See collection docs under `apps/cms/src/collections` and the earlier product notes for Groups, Concepts, Locations, Knowledge Documents, Assignments, Admin Grants, Positions, and Departments.
