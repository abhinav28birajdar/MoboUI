# MoboUI

A Next.js mobile UI catalog and multi-file code playground for Expo, React Native Web and Flutter Web. The existing component, screen, template, theme and local project pages remain integrated in the same application.

## Start

Use Node 22.18 or newer:

```sh
npm ci --legacy-peer-deps
npm run dev
```

Open the URL printed by Next.js, then `/playground`. Projects, favorites and settings are stored in the browser; the basic website needs no database.

## Real execution

- **Expo:** public domains run React and React Native Web project files in a bundled browser preview. No player URL is required. Expo Go connects through Snack. Projects needing additional packages can use a configured Expo web player or a compatible Expo Go device.
- **React Native Web:** isolated Vite worker with React Fast Refresh. Compatible source edits preserve React state. Native-only APIs require native infrastructure.
- **Flutter Web:** isolated Flutter SDK compilation, actual rendered widgets and runtime errors. Edits rebuild the app and reset state; this is not native Hot Reload.
- **Android:** opt-in Linux/KVM runtime with disposable Android 15 devices, APK upload and install, touch input, screenshots and app Logcat. The Java, Kotlin and Compose editors use an optional offline Gradle worker. The separately configured upstream WebRTC gateway remains available in the playground hub.

An iPhone or Pixel frame changes the viewport; it is not an operating-system emulator. Catalog previews are authored web examples; the playground executes editor source.

Build the optional workers with Docker Linux containers:

```sh
docker compose -f docker-compose.playground.yml --profile workers build
docker compose -f docker-compose.playground.yml up -d api
```

See [MOBILE_PLAYGROUND_SETUP.md](MOBILE_PLAYGROUND_SETUP.md) for origin configuration, security, deployment, dependencies, limitations and verification. The frontend can deploy separately to Vercel; compiler workers require a dedicated Docker host.

For the native Android host and its APK and Gradle workflows, see [ANDROID_RUNTIME_SETUP.md](ANDROID_RUNTIME_SETUP.md).

## Checks

```sh
npm test
npm run test:server
npm run type-check
npm run lint
npm run build
npm run test:e2e
```

Browser tests need Chrome, a running website and `E2E_BASE_URL`. Set `E2E_EXPO=1` for hosted Expo tests or `E2E_WORKERS=1` for Docker-backed tests. `npm run test:flutter` tests trusted Flutter examples using a local Flutter SDK.
