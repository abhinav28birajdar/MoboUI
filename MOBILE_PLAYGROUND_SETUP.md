# MoboUI mobile playground setup

## Architecture

The existing Next.js 15 App Router / React 19 website is retained. Catalogs, screen
templates, theme studio, community demos, favorites, history, settings and saved
projects use static content and browser storage. There is no website account,
database, Supabase connection, or server-side project persistence.

`components/playground/PlaygroundStudio.tsx` is the shared Monaco editor shell.
Adapters in `lib/playground/adapters` implement initialization, source updates,
run/reload, stop, status, logs, capability reporting and disposal:

* Expo uses the official `snack-sdk`, with files/dependencies and a separate
  hosted React Native Web runtime. Expo's hosted services and internet access are
  required. A React mount acknowledgement determines the running state.
* Flutter sends Dart sources to the separate API. A restricted Docker worker
  uses the official Flutter SDK to produce a release web build. Editing triggers
  a debounced rebuild and refresh, not state-preserving native hot reload.
* React Native CLI-compatible source uses an isolated Vite / React Native Web worker with React Fast Refresh and a proxied HMR WebSocket.
  Native modules are rejected with a compiler diagnostic. This is a browser
  rendering target, not a native Android or iOS emulator.

The catalog's device frames display authored interactive web twins. Editing source
executes code only in the playground runtimes, never in the website's React tree.
Screen size/orientation controls do not provide native APIs.

## Run the website

Use Node 22.18+ (the trusted Flutter smoke script imports TypeScript directly).

```sh
npm ci --legacy-peer-deps
npm run dev
```

Open the Local URL printed by Next.js (normally `http://localhost:3000`). Expo can
run without any local API. Local browsing, editing and saving also work without
the workers. Visited public pages and static assets are cached by the PWA;
unvisited pages and external runtimes are not guaranteed offline.

```sh
npm run type-check
npm run lint
npm test
npm run build
npm start
```

Monaco assets are copied locally by `predev` and `prebuild`. A textarea remains
available if Monaco cannot load.

## Run isolated Flutter and React Native Web builds

For the Expo-hosted web player, open the site on `http://localhost:<port>`.
Expo's runtime accepts the localhost hostname for development. On other origins
the default player compiles the current JavaScript, TypeScript and JSX files
inside a sandboxed iframe using the bundled React and React Native Web packages.
Each run remounts the project. The frame blocks external network requests.
For additional packages, use Expo Go or configure a separate Snack web player
that allows your website origin. Set `NEXT_PUBLIC_EXPO_WEB_PLAYER_URL` before building the
website, for example `https://expo-preview.example.net/v2/%%SDK_VERSION%%`.
Serve the player on an isolated HTTPS origin and follow the [upstream Snack
runtime setup](https://github.com/expo/snack/tree/main/runtime). The Expo Go
connection does not depend on the browser player origin.

Start Docker Engine using Linux containers. Worker image builds download the SDK
and pinned dependencies; subsequent user builds disable network access.

```sh
docker compose -f docker-compose.playground.yml --profile workers build
docker compose -f docker-compose.playground.yml up -d api
```

The API listens at `http://localhost:4000`, isolated artifacts at
`http://localhost:4001`. Check `http://localhost:4000/health`. The worker services
are image definitions, not permanently running containers; the API creates a
restricted container for each Flutter build and removes it afterwards. RN Web keeps a bounded live container until Stop, expiry or disposal.

For a locally running API with Docker workers:

```sh
npm ci --prefix server
node server/index.js
```

Set `WEBSITE_ORIGIN` to the actual frontend origin, including its port. For example
in PowerShell, when Next is on 3001:

```powershell
$env:WEBSITE_ORIGIN='http://localhost:3001'
node server/index.js
```

Use `.env.playground.example` as a configuration reference. Next.js reads frontend
variables from `.env.local`; the standalone Node API reads process environment
variables (it does not automatically load that file). Compose accepts `--env-file`.
Do not overwrite existing `.env.local` secrets when adding these settings.

In Flutter or React Native Web, press **Run**. A successful compile first enters
`starting`; only a message from the matching iframe/session/revision changes it
to `running`. Build and runtime diagnostics appear in the console. **Stop** removes
artifacts; leaving the editor disposes its session. Idle sessions expire after
20 minutes. The default quota is 3 sessions per owner, 6 per IP, 20 globally and
2 concurrent builds. Flutter builds time out after 300 seconds. Vite startup times out after 60 seconds; at most three live RN workers are allowed.

Flutter supports `lib/*.dart` and nested Dart files with SDK packages. Its
dependencies are locked by the image. The RN worker supports React, React DOM,
React Native Web, React Navigation native/bottom-tabs, safe-area-context, screens, SVG and Lucide icons, plus relative project source imports. It does not install
user-supplied npm packages. Expo's dependency editor handles supported packages
through Snack.

**Format** uses Prettier for TS/JS/JSON and a restricted Dart formatter worker for
Dart. **Save** stores a project on this browser; **Share** encodes source in a URL
fragment; **Download** creates a ZIP. Shared URLs and archives contain the source,
so exclude secrets. No upload is required to save a local project.

DartPad's external action copies the current Dart source and opens DartPad for
pasting. It does not claim to prefill arbitrary code through an unsupported query
parameter. DartPad has its own package restrictions.

## Deployment and isolation

| Environment | Available functionality |
| --- | --- |
| Vercel frontend only | Entire local-data website, editor, exports, Expo hosted preview |
| Localhost + Docker Linux containers | Flutter Web and RN Web isolated builds |
| HTTPS frontend + dedicated build host | The same web targets, using configured public API/preview origins |
| Linux/KVM native host | Disposable Android devices, APK upload and native Gradle builds. Follow [Android host setup](ANDROID_RUNTIME_SETUP.md). |

Never run Flutter/Gradle/emulators or arbitrary submitted code in Next.js routes,
Vercel functions, or directly in the API process. The API controls Docker and must
run on a dedicated worker host. Its Docker socket is powerful; do not mount
production secrets or unrelated workloads into this host.

For remote deployment:

1. Use distinct HTTPS origins for the website, build API and preview artifacts.
   Prefer a separate registrable domain for untrusted previews; do not share
   domain cookies with the website.
2. Set `NEXT_PUBLIC_PLAYGROUND_API_URL` and
   `NEXT_PUBLIC_PLAYGROUND_PREVIEW_ORIGIN` before building the frontend.
3. Set API `WEBSITE_ORIGIN`, `PREVIEW_ORIGIN`, `BIND_HOST` behind a reverse proxy,
   and `NODE_ENV=production`. Set a strong `PLAYGROUND_ACCESS_TOKEN`. The service
   refuses production startup without that gate.
4. Enter the service gate in the editor's **Worker connection** control. It stays
   in memory. Do not put it in `NEXT_PUBLIC_*` or commit it.
5. Preserve exact-origin CORS and authenticated WebSocket connections. The API
   issues expiring owner tokens and checks ownership on every session operation.
   HTTP polling is the editor's synchronization fallback; Socket.IO also supports
   authenticated source updates and owner-scoped state events.
6. Keep ADB, emulator gRPC, Docker and compiler ports private. Configure TLS and
   resource monitoring. There is no database or Redis requirement for this
   bounded single-service configuration; horizontal scaling needs shared state
   and a proper job queue before deployment.

Workers run as uid 1000 with a read-only root, no outbound network, dropped capabilities,
bounded CPU/memory/PIDs, bounded tmpfs, validated source paths and output limits.
API and preview responses are not cached. Preview CSP blocks external networking,
service workers, form submission and object embeds. The iframe sandbox forbids
top navigation and popups. Containers are defense in depth, not a claim of perfect
isolation against hostile public workloads.

The old `docker-compose.yml` describes legacy database services. Use
`docker-compose.playground.yml` for this implementation; it requires no database.
Legacy `src_old`, `database` and `supabase` files are retained as existing workspace
material and are not imported by the current application.

## Verification commands

### Optional Android streaming

The playground hub includes a lazy-loaded `android-emulator-webrtc@2.0.1` client.
Set `NEXT_PUBLIC_ANDROID_GATEWAY_URL` to an already provisioned gateway, rebuild,
then use **Connect host**. The client checks the real boot status before connecting
and reports actual WebRTC state/errors. Mouse, touch and keyboard forwarding are
provided by the upstream client. Disconnect unmounts it and closes the stream.

Run `node scripts/android-host-check.mjs` on the native host to check Linux, KVM,
Docker and ADB. Follow the linked upstream container/gateway setup on a dedicated
Linux host. Keep ADB and gRPC on the private host network. Install APKs there using
`adb -s <private-device-serial> install -r <app.apk>`; never expose ADB publicly.
The upstream client's REST token hook does **not** authenticate its WebSocket.
Your gateway must protect WebSocket upgrades independently (for example, a
short-lived authenticated host-session cookie), validate Origin, enforce ownership,
and provide TURN where needed. Do not expose an unauthenticated gateway.

The gateway integration connects an existing device. The separate [Android host
setup](ANDROID_RUNTIME_SETUP.md) provisions a dedicated device per session and
supports APK upload and offline Gradle builds. Browser previews work without
either native host configuration.

```sh
npm test
npm run test:server
npm run type-check
npm run lint
npm run build
npm run test:flutter
npm run test:e2e
```

Set `E2E_BASE_URL` to the running website. Playwright uses installed Chrome and
keeps separate run output directories. Prefer a production server for the full
sitemap test. Set `E2E_EXPO=1` to include the network-dependent Expo execution test.
The RN execution tests compile only committed, trusted examples locally; this is
not an alternative execution path for submitted user code. Flutter smoke tests
require `flutter` on PATH and check counter, login, showcase, runtime-error and
compiler-error examples using real widget tests/release web builds.

Native Android streaming, native APK builds and stateful hot reload require a
Linux/KVM machine and cannot be validated by Flutter Web or viewport frames.
Do not report them as working based on browser-only checks. Self-hosting can use
free software but still incurs hardware, bandwidth and maintenance costs.

## Source references

* [Expo Snack SDK](https://github.com/expo/snack/blob/main/docs/snack-sdk.md)
* [Flutter Web embedding](https://docs.flutter.dev/platform-integration/web/embedding-flutter-web)
* [React Native Web](https://github.com/necolas/react-native-web)
* [Android emulator containers](https://github.com/google/android-emulator-container-scripts)
* [Android WebRTC gateway protocol](https://github.com/google/android-emulator-container-scripts/blob/master/js/docs/protocol.md)

## Change inventory

The pre-existing site and playground implementation were preserved. This pass
connects `server/index.js` to the existing `SessionManager`/`ContainerManager`, adds
API security/lifecycle tests, Docker/worker configuration, a worker dependency
lockfile, Playwright route/runtime tests, Dart formatting and Flutter error
forwarding. It also fixes site lint errors, contact labels, inaccurate emulator
copy, and remaining amber colors. See the verification section below for executed checks
and any infrastructure-dependent outcomes.

## Live runtime details

The Vite worker uses trusted configuration and an image-pinned package allowlist. User configuration files and package lifecycle scripts never execute on the API host. HMR and HTTP traffic pass through a session capability URL on the separate preview origin. The worker network is Docker-internal, without outbound internet. Your reverse proxy must forward WebSocket upgrades under `/live/`.

Compatible component edits preserve React state. Changing exports, hook signatures or app structure can cause React to remount. NativeWind transformation and arbitrary npm installation are not enabled in this worker. Use supported inline/StyleSheet styling or provision and validate additional dependencies in the image.

Expo resolves missing compatible dependencies through Snack. Its device URL is rendered as a QR code when available; this requires a compatible Expo Go version and network connection and does not promise support for custom native modules.

Build the trusted offline Flutter counter fallback with `node scripts/build-flutter-fallback.mjs`. It generates `public/flutter-fallback` using the installed Flutter SDK. When the compiler is unavailable, the preview offers this explicitly labelled sample. It is interactive but does not reflect editor changes. Flutter user dependencies are restricted to the image's SDK/template package set; arbitrary pub.dev dependencies are not installed during submissions.

Use `npm run test:e2e -- tests/e2e/vite.spec.ts` to verify state preservation and compiler overlays using trusted local examples. Use `E2E_WORKERS=1` for the actual API/container/iframe path. These tests complement security, lifecycle and artifact-expiry tests in `server/tests`.

## Isolation implementation notes

Source is transferred as bounded data arguments to a fixed writer inside `/input` tmpfs; it is never interpolated into shell code. The root filesystem stays read-only. Flutter retains its container until the API extracts the bounded build artifacts, then removes it. The generated Flutter package configuration reuses the image's locked dependencies without running `pub get` for submissions.

When the API runs directly on Windows, RN Web uses a small trusted TCP relay container with a fixed Vite destination. Only its loopback port is published. The source worker remains on a Docker-internal network. In Compose the API joins that internal network directly. Orphan worker containers and labelled networks are removed before API startup. Run one API instance per dedicated Docker host.

Device viewports render at their selected CSS pixel dimensions and scroll within the panel. Use full screen for a larger viewing area. This avoids scaling-related pointer-coordinate errors in embedded runtimes.
