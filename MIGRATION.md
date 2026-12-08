# ZERO NOISE migration

## Repository layout

| Path | Responsibility |
| --- | --- |
| `apps/web` | Existing Next.js routes, web auth adapter, Three.js, browser notifications and PWA |
| `apps/mobile` | Expo Router, React Native screens, SecureStore, native navigation and platform integrations |
| `packages/api` | HTTP transport, response envelopes and typed feature endpoints |
| `packages/auth` | Platform-neutral session rules and refresh coordination |
| `packages/core` | Platform-neutral validation, date/goal helpers and models |
| `packages/theme` | Shared brand colors and visual primitives |
| `packages/config` | Public API URL, deployment paths and app identifiers |
| `../zero-noise-backend` | Existing NestJS, Prisma, deployment and database migrations |

## Migration stages

1. Move the website inside its existing Git repository and update the Pages build to publish `apps/web/out`. Preserve `/zero-noise-frontend`, route URLs, environment variable names and the PWA.
2. Extract endpoint contracts and rules into shared packages. Keep server enforcement in NestJS. Keep `window`, `document`, cookies, file downloads and browser routing in the web app.
3. Add the Expo shell, brand assets, light/dark themes, session and onboarding routes, then native feature screens. Preserve user IDs, subscription entitlements and database state through the existing API.
4. Verify web build and route export, the mobile TypeScript check and Expo bundling. Run native device acceptance before labeling a workflow complete.

## Compatibility risks

- The browser receives rotating refresh tokens in an HttpOnly cookie. The native client needs a dedicated login/refresh contract that returns the same rotated token for SecureStore. Keep existing browser responses unchanged and use the existing auth service and token table.
- Web Push uses VAPID subscriptions and a browser service worker. Native background delivery needs a separate device-token registration and delivery path. In-app notifications can use the existing list, unread and mark-read endpoints.
- Razorpay checkout is browser UI. Preserve existing plans and backend entitlements. Verify eligible native billing flows and store policy before implementing or advertising in-app purchases.
- Server-saved data belongs to the account. The website currently keeps avatar previews and review drafts in local browser storage. Cross-device synchronization for those fields would require a separate product and data change.
- Export/download, microphone and file picker, background timers, system permission prompts, Apple Health imports and external links require real Android and iOS verification.

## Where to make changes

Update shared API call shapes in `packages/api`, session flow in `packages/auth`, reusable validation in `packages/core`, and shared visual values in `packages/theme`. Put screen markup and platform interactions in the relevant app. Keep API validation, subscription enforcement and persistent data changes in the backend. Use `npm run build:web` for the existing Pages export and `npm run start:mobile` for Expo. Store builds run from `apps/mobile` with its EAS profiles and separately managed signing credentials.

`packages/api` uses injected Axios clients and exports feature models with their endpoint contracts. Website service modules are adapters for the browser cookie transport, and the app constructs the same services with the native bearer-token transport. Expo's Metro resolver pins React to the native app's React 19 installation because Next.js 14 still uses React 18. Shared packages have no React dependency.

## Native acceptance and remaining parity

The current [website-versus-Expo checklist](PARITY.md) supersedes the initial status below and tracks native build configuration and device acceptance.

| Area | Current implementation and next verification |
| --- | --- |
| Account | Native login, signup, password recovery, onboarding, profile, email/password changes and account deletion. First deploy the additive native auth endpoints, then test session rotation, cold launch and logout on both platforms. |
| Workspace | Native dashboard/check-in, activity and goal records, skills, focus sessions, reviews, chat management, settings and in-app notifications. Verify a write made in either client appears after refresh in the other. |
| Reports and integrations | PDF/CSV/JSON share, invoice share, WhatsApp, calendar import/sync, meetings, teams, benchmarks and wearable import workflows. Verify document provider picks and share sheets on both platforms. |
| Billing | Existing entitlement and usage data, invoices, and eligible renewal controls appear in the app. Native purchases, plan changes and organization billing/checkout still need platform billing design and acceptance. |
| Notifications | Native inbox reads the same data and supports test notifications and read state. Background push still needs an Expo/APNs/FCM token registration and dispatch path, plus platform credentials. |
| Remaining UI | Public support currently opens in the system browser. Complete native equivalents for remaining public pages, advanced analytics/history controls, voice input, full team administration, and other web-only controls before claiming feature parity. |

The authentication change adds two native endpoints to the existing NestJS controller, with no schema change. They use the same credential verification and token rotation services, omit browser cookies, and return token pairs for SecureStore. Existing cookie routes remain the browser contract. The native endpoint integration, store billing and background push are separate deployment and verification gates.
