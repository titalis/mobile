# Titalis

**The grocery list that fills itself.** Scan anything as it runs out and it lands in your cart. Share carts with the people you live with, so nobody forgets the milk again.

This is the iOS and Android app, built with [Expo](https://expo.dev) and React Native. It talks to the [Titalis backend](https://github.com/titalis/backend).

| | |
|---|---|
| **Framework** | Expo SDK 58 · React Native 0.88 · React 19 |
| **Language** | TypeScript (strict) |
| **Navigation** | Expo Router (file-based, `src/app`) |
| **Sign-in** | Google (native SDK) · Apple (coming soon) |
| **Design** | Material 3–inspired tokens · Figtree · light and dark |

## Walkthrough

https://github.com/user-attachments/assets/1916a409-22f6-4b67-81d9-3676b6da442e

## Getting started

### Prerequisites

- **Node.js** 20 or newer
- **Android:** [Android Studio](https://developer.android.com/studio) with an emulator, or a phone with USB debugging. Set `JAVA_HOME` to Android Studio's bundled JDK:
  ```bash
  export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
  ```
- **iOS:** Xcode on a Mac
- The [backend](https://github.com/titalis/backend) running locally, on `http://localhost:3000` by default
  - The voice assistant calls the backend's `POST /chat/v2`, which needs `OPENAI_API_KEY` set on the backend (`503` without it). With `EXPO_PUBLIC_ASSISTANT_CHAT=v1` it uses the legacy `POST /chat` instead, which needs `AI_GATEWAY_API_KEY`. Without the key, the assistant says it couldn't get an answer.

### 1. Install

```bash
npm install
cp .env.example .env
cp .env.example .env.development.local
```

Keep only the Google client IDs in `.env` and only `EXPO_PUBLIC_API_URL` in `.env.development.local`. See [Environment variables](#environment-variables).

### 2. Build the development app (once)

Titalis uses native code that Expo Go doesn't include (Google Sign-In), so it runs in its own **development build**. Build and install it once:

```bash
npm run android   # npx expo run:android
npm run ios       # npx expo run:ios
```

Rebuild only when you add a library with native code or change native config in `app.json` or `app.config.ts`. Changes to JS, TS, styles or screens hot-reload as usual.

### 3. Run

```bash
npx expo start
```

Open the Titalis app on your emulator or phone. It connects to the dev server, and saving a file updates the app instantly.

To let an Android emulator or USB-connected phone reach the backend on your Mac's `localhost`:

```bash
adb reverse tcp:3000 tcp:3000
```

## Environment variables

Values live in git-ignored `.env` files. `.env.example` lists them all. `EXPO_PUBLIC_*` values are built into the app, so **never put secrets here**. After changing an `.env` file, restart with `npx expo start --clear`.

Each Expo command runs in development or production mode, and the mode picks the files, so debug builds talk to your local backend and release builds to the public one:

| File | Loaded by | Holds |
|---|---|---|
| `.env` | Every build | The Google client IDs |
| `.env.development.local` | `npx expo start`, debug `run:android` / `run:ios` | `EXPO_PUBLIC_API_URL` of your local backend |
| `.env.production` | Release builds: `run:android --variant release`, `run:ios --configuration Release` | `EXPO_PUBLIC_API_URL` of the public backend (`https://`) |

Don't create `.env.local`: it loads in both modes and overrides `.env.production`. EAS Build can't see these files; it will need the same values as EAS environment variables (`eas env:set`).

| Variable | What it is |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend base URL. Locally `http://localhost:3000`, or your Mac's LAN IP on a phone over Wi-Fi. In `.env.production`, the public `https://` URL |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google OAuth **Web** client ID. Google issues the ID token for this client |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Google OAuth **iOS** client ID. Also generates the iOS URL scheme in `app.config.ts`, so changing it needs an iOS rebuild |
| `EXPO_PUBLIC_APPLE_SIGN_IN` | Optional. `false` builds without Sign in with Apple and hides its button. Needed to install on your iPhone with a free (personal) Apple team, which can't sign that capability. Changing it needs `npx expo prebuild --clean --platform ios` |
| `EXPO_PUBLIC_ASSISTANT_CHAT` | Optional. Which backend endpoint the voice assistant uses: `v2` (default, `POST /chat/v2`, text plus cart blocks) or `v1` (legacy `POST /chat`, text only), e.g. against a backend without `/chat/v2`. Built in at build time; restart Metro after changing it |

## Authentication

Users sign in with Google's native SDK. The app sends Google's ID token to the backend and gets back a Titalis session token, which it stores in the device's secure storage (Keychain or Keystore).

```mermaid
sequenceDiagram
    participant App
    participant Google as Google Sign-In SDK
    participant API as Titalis API
    App->>Google: signIn()
    Google-->>App: ID token
    App->>API: POST /auth/google { idToken }
    API-->>App: { token, expiresAt, user }
    App->>API: Authorization: Bearer <token>
```

- **Protected routes:** everything under `src/app/(app)` requires a session. Signed-out users only see `sign-in`.
- **On launch:** the saved session is checked with `GET /auth/me`. If the backend rejects it, the app signs in to Google again in the background. If the server can't be reached, the saved session is kept so the app still opens offline.
- **Sign-out:** clears the session on the device, signs out of Google, and calls `POST /auth/logout`.

### Setting up Google Sign-In

In [Google Cloud Console](https://console.cloud.google.com), under **Google Auth Platform**:

1. Configure the consent screen (app name, support email, audience). While the app is in *Testing*, add test users.
2. Create three OAuth clients:

   | Type | Configuration | Used by |
   |---|---|---|
   | Web application | Name only | `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, backend |
   | iOS | Bundle ID `com.titalis.app` | `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, backend |
   | Android | Package `com.titalis.app` plus signing key SHA-1 | Google only (not referenced in code) |

3. On the backend, set `GOOGLE_CLIENT_IDS=<web client ID>,<iOS client ID>`.

Each Android signing key needs its own Android client: the local debug key, EAS builds and the Play Store each have one. To get the local debug SHA-1, run this after the first `npm run android`:

```bash
keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android | grep SHA1
```

`DEVELOPER_ERROR` on sign-in almost always means the package name or SHA-1 doesn't match an Android client.

## Project structure

```
src/
├── app/                  # Routes only (Expo Router). Every file is a screen
│   ├── _layout.tsx       #   Root: fonts, splash, providers, route guards
│   ├── sign-in.tsx       #   Welcome / sign-in
│   └── (app)/            #   Signed-in screens: Home, search, add/new/join cart, scanner, cart, product, assistant
├── screens/              # Screen bodies that routes render, one folder each
│   └── welcome/ home/ search/ add-cart/ scanner/ cart-detail/ product-detail/ assistant/
├── api/                  # TanStack Query hooks, query keys and backend DTOs
├── components/           # Shared UI: ThemedText, icons, shimmer, animations, cart picker, add-to-cart sheet, menu, dialog, snackbar
├── auth/                 # Session provider, Google Sign-In, secure storage
├── lib/                  # Backend client, query client, formatting, helpers
├── theme/                # Design tokens
├── config.ts             # Values read from the .env files
└── constants.ts          # App name and other constants
docs/
└── navigation.md         # Route map: every screen and how they connect
```

Generated native folders (`android/`, `ios/`) are not committed. Expo creates them from `app.json` and `app.config.ts`.

## Sharing a cart

"Share cart" in a cart's header creates an invite (`POST /carts/:id/invites`) and opens the phone's share sheet with a link:

```
https://app.titalis.com/join?code=<code>
```

- `<code>` is the backend's invite code: 24 random, case-sensitive characters. It expires after 7 days, and each share creates a new one.
- Nothing serves `app.titalis.com` yet, so tapping the link doesn't open the app. The person who receives it opens Titalis, taps "Add cart", then "Join a cart", and pastes the link or the code. The app reads the `code` parameter (`src/lib/invite.ts`).
- The link's path matches the app's `/join` route. Making the link open the app later needs the domain to serve Android's `/.well-known/assetlinks.json` and iOS's `/.well-known/apple-app-site-association`, plus `android.intentFilters` and `ios.associatedDomains` in `app.json` (a new build).

## Design system

All visual values come from `src/theme`. Import them from `@/theme` and don't hardcode colors, sizes or fonts in screens.

| File | Contents |
|---|---|
| `colors.ts` | M3 color roles for light and dark (`primary`, `surfaceContainer`, `card`, `feature`…), cart pastels, and `useColors()` |
| `palette.ts` | The six tonal palettes the roles are built from. Use roles in code, not raw tones |
| `typography.ts` | Figtree 400–700 and the M3 type scale (`displayLarge` … `labelSmall`) |
| `spacing.ts` | 4 dp grid: `xxs` 2 → `xxxl` 48 |
| `radius.ts` | Corner radii: `xs` 4 → `xl` 28, `full` |
| `elevation.ts` | Surface tones and shadows per elevation level |
| `sizes.ts` | Touch targets and component sizes (48 dp minimum) |

For text, use `<ThemedText variant="titleMedium" color="onSurfaceVariant">`. It applies the type scale, the color role and Dynamic Type limits.

## Scripts

| Command | What it does |
|---|---|
| `npx expo start` | Start the dev server |
| `npm run android` / `npm run ios` | Build and install the development app |
| `npx tsc --noEmit` | Type check |
| `npx expo-doctor` | Check dependencies and config |
| `npx expo install <pkg>` | Add a package at the SDK-compatible version. Use this instead of `npm install <pkg>` |

## Contributing

Work happens on branches and lands through pull requests; nothing is pushed to `main` directly.

- [AGENTS.md](AGENTS.md): workflow, conventions and PR rules for humans and AI agents.
- [.github/pull_request_template.md](.github/pull_request_template.md): every PR lists its routes, highlights navigation changes on the graph from [docs/navigation.md](docs/navigation.md), explains the change with diagrams, and includes test steps in plain language that a person can follow and an agent can translate into Android or iOS commands.
