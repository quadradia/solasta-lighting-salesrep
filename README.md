# solasta-lighting-salesrep

The Solasta Lighting sales rep app: each rep's leads, signed deals, commission, pay and payouts.

It is one [Expo](https://expo.dev) (React Native) codebase. The web export is a progressive web app that reps install
from the browser today; iOS and Android builds come later from the same screens with EAS.

## Run it

```bash
npm install
cp .env.example .env.local        # then fill it in, or set EXPO_PUBLIC_USE_MOCK_API=true
npm run web                       # http://localhost:5175
```

`EXPO_PUBLIC_USE_MOCK_API=true` runs every screen on made-up sample data with no sign-in.

| Command | Does |
| --- | --- |
| `npm run web` | Dev server for the browser on port 5175 |
| `npm start` | Dev server for Expo Go or a development build |
| `npm run build:web` | `expo export -p web` into `dist/`, then the Workbox service worker (`workbox-config.js`) |
| `npm run deploy` | Build and publish to Cloudflare (see Deploy) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests (`test/`) |

## Layout

```
src/
  app/        screens (Expo Router): (tabs)/ Leads, Deals, Pay, Payouts; leads/[leadId], payouts/[proxy], profile, sign-in, callback
  core/       API client, DSM envelopes, types, TanStack Query hooks, formatting, commission helpers (no DOM, no React Native)
  auth/       sign-in behind one context: AuthProvider.web.tsx (oidc-client-ts, redirect) and AuthProvider.tsx (expo-auth-session)
  storage/    keyValueStore (.web: localStorage, native: SecureStore) and the TanStack Query cache persister
  ui/         shared components and theme
public/       index.html template, PWA manifest and icons
```

Platform files: Metro picks `*.web.tsx` for the web build and the plain file for iOS and Android.

## Sign-in

Authorization code + PKCE against the NOAH Identity Server, public client `solasta-sales-rep`, scopes
`openid profile email workforce offline_access`, tenant pinned with `acr_values=tenant:<proxy>`.

- Web: a full-page redirect to `<origin>/callback` (a popup breaks in an installed iPhone PWA). Tokens live in
  localStorage so the installed app stays signed in; refresh tokens rotate.
- Native: the system browser (`solastarep://callback`), tokens in the Keychain or Keystore.

## API

The Solasta API's rep endpoints (`api/me`, policy `TeamMember`, quadradia/solasta-lighting-est-api `MeController`).
The API finds the rep from the token, so the app never sends a rep id. Types are in `src/core/types.ts`; change them
together with the API's `MyWorkDtos.cs`.

| Screen | Endpoint |
| --- | --- |
| Leads, lead | `GET api/me/leads?search=` |
| Deals, lead | `GET api/me/deals` |
| Pay | `GET api/me` (earnings summary), `GET api/me/earnings` |
| Payouts | `GET api/me/payouts`, `GET api/me/payouts/{proxy}` |
| Profile | `GET api/me` |

Answers are cached on the phone (TanStack Query persisted to AsyncStorage) so screens open with no signal; signing out
clears them. The service worker caches only the app shell, never API answers.

## Deploy

Cloudflare Workers static assets (`wrangler.jsonc`) at `reps.mysolasta.com`, like the admin app:

```bash
npx wrangler login     # once
npm run deploy         # build:web with .env.production, then wrangler deploy
```

`.env.production` holds the production Identity Server and API hosts. The origin must also be in the
`solasta-sales-rep` client's lists (Identity Server migration `20261219_1500`) and in the API's `Cors:AllowedOrigins`.
`public/_headers` keeps `index.html`, `sw.js` and the manifest uncached, so a deploy reaches reps at their next launch.
