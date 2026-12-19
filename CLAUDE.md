# solasta-lighting-salesrep

Solasta sales rep app: Expo (React Native + React Native for Web) with Expo Router. The web export is the PWA; native
builds come later from the same code. README.md has the layout, commands and endpoints.

- Work tracking: a GitHub issue first, then a PR that says `Closes #<issue>`. Default branch `main`.
- Expo changes every SDK. Check the installed `expo` major version and its docs (or the types in `node_modules`)
  before using an Expo or React Native API; add packages with `npx expo install` so versions match the SDK.
- Routes only in `src/app`. Logic that is not UI goes in `src/core` (no DOM, no React Native imports) so it can be
  shared with the installer app (quadradia/solasta-lighting-installer, same stack) later.
- Platform differences go in `*.web.ts(x)` files next to the native one, with the same exports (`src/auth`,
  `src/storage`). Never reach for `window` or `document` outside a `.web` file.
- No business rules here: commission, pay and lead access are worked out by the Solasta API (`api/me`). Keep
  `src/core/types.ts` in step with its `Solasta.Business/Models/WRK/MyWorkDtos.cs`.
- A rep sees only their own data. Never cache API answers in the service worker; sign-out clears the query cache.
- Never commit real customer data. The mock API (`src/core/mockRepApi.ts`) uses made-up names.
- `npm run typecheck`, `npm test` and `npm run build:web` (with `EXPO_PUBLIC_USE_MOCK_API=true`) before a PR.
- Settings are `EXPO_PUBLIC_*` (public, shipped in the bundle); never put a secret in them.
