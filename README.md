# ZERO NOISE

The client monorepo contains the Next.js website and a native Expo Router app. Both use the existing NestJS API. The API retains its separate repository and deployment.

## Development

Use Node.js 20.19.4 or newer and install from the repository root.

```bash
npm ci
npm run dev
npm run start:mobile
```

`npm run dev` opens the Next.js development server. `npm run start:mobile` starts Expo for Android and iOS. Copy `apps/mobile/.env.example` to `apps/mobile/.env.local` to select a device-reachable HTTPS API. That API must include `POST /api/v1/auth/native/login` and `POST /api/v1/auth/native/refresh` for native sign-in and restart recovery. Use a test account and an API connected to a test database for acceptance checks. Never put credentials in `EXPO_PUBLIC_*` configuration.

## Build and verify

```bash
npm run build:web
npm run typecheck:mobile
cd apps/mobile
npx expo export --platform android --platform ios
```

The web export is `apps/web/out`. GitHub Pages still serves the same `/zero-noise-frontend/` routes and PWA. To install the PWA, open its `/mobile/` page in Chrome or Safari and use the browser's Home Screen installation option.

Expo's export produces Android and iOS JavaScript bundles for verification. For signed builds, link `apps/mobile` to the intended EAS project, verify the Android package and iOS bundle identifiers, configure signing credentials, and build with the `preview` or `production` profile in `apps/mobile/eas.json`. The app registers the `zeronoise://` scheme through Expo Router. App and Universal Links for a hosted domain require association files and are separate from the custom scheme.

## Maintenance

See [MIGRATION.md](MIGRATION.md) for package responsibilities, API compatibility and the native acceptance checklist.
See [PARITY.md](PARITY.md) for the current workflow comparison, push setup and release gates.
