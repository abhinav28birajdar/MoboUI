# Native Android host

MoboUI's Android workspace uses the official Android Emulator with a Google APIs
Android 15 x86_64 image. The API controls the device over private ADB. The browser
requests PNG screenshots from its session and sends bounded input commands.
Production cloud and Linux/KVM end-to-end verification are pending.

## Provision a Linux host

Use a dedicated x86_64 Linux machine with Docker Engine, Compose, working
`/dev/kvm` and hardware virtualization. A practical starting point is 8 vCPU,
16 GB RAM and 40 GB of disk for the downloaded SDKs and images. Only run one
MoboUI worker API per Docker Engine. Review and accept the [Android SDK
terms](https://developer.android.com/studio/terms) before building the images.

```sh
test -c /dev/kvm
stat -c %g /dev/kvm
docker info
ACCEPT_ANDROID_SDK_LICENSES=yes docker compose -f docker-compose.playground.yml --profile android-image build android-runtime android-builder
```

Set the following values in a private Compose environment file or in the host
shell. Generate the shared operator key with `openssl rand -hex 32`.

```dotenv
WEBSITE_ORIGIN=http://localhost:3000
PREVIEW_ORIGIN=http://localhost:4001
ANDROID_RUNTIME_IMAGE=moboui-android-runtime:local
ANDROID_BUILD_IMAGE=moboui-android-gradle:local
ANDROID_KVM_GROUP=0
PLAYGROUND_ACCESS_TOKEN=
```

Use the numeric KVM group from `stat`. Supply the generated access key, then run
`docker compose --env-file <private-file> -f docker-compose.playground.yml up -d --build api`.
The host publishes API and preview ports only on loopback. Build the frontend with
`NEXT_PUBLIC_PLAYGROUND_API_URL` pointing to the API endpoint reachable from the
browser. Use `npm ci --legacy-peer-deps` and `npm run dev` for local Next.js.

Open `/playground/apk`, enter the access key, start Android and install an APK.
The device supports x86_64 and compatible x86 APKs. Use `/playground/java`,
`/playground/kotlin` or `/playground/compose` to edit a starter, build and run it,
or upload a compatible Android Studio project with an `app` module. To omit
source builds, leave `ANDROID_BUILD_IMAGE` empty and build only the device image.

## Remote access

Put the API behind an HTTPS reverse proxy and configure `WEBSITE_ORIGIN` to the
exact frontend origin. Set the public API URL at frontend build time. Permit an
APK request body up to 64 MiB and allow at least 90 seconds for a client upload.
Keep operator access private. Each device session requires both an expiring
owner credential and a device credential, kept in browser memory. Dropping the
operator key from the environment disables native access after an API restart.
Disable the native runtime by unsetting `ANDROID_RUNTIME_IMAGE` and restarting API.

The API uses Docker's privileged control socket. The Android and Gradle containers
have separate filesystems, read-only roots, no Docker socket and no network. The
emulator has KVM access and runs with a per-session writable home in tmpfs. Gradle
builds use the image's pinned toolchain and copy cached dependencies into a new
tmpfs for each build. Keep the worker host isolated from unrelated projects and
secrets. This configuration is intended for gated self-hosting.

The API allows one session at a time. It expires after 30 minutes or two minutes
without activity. Startup removes stale devices and build containers. Ending a
session removes its temporary files and discards the last built APK. The API
accepts one APK up to 64 MiB or a project ZIP up to 16 MiB and 500 entries with a
48 MiB expansion limit. The compiler runs `:app:assembleDebug` offline, with
Gradle 8.10.2, Java 17, SDK 35, and the dependencies seeded by the starters.

## Verify

On the Linux Docker host, with the API and both images configured, run
`node scripts/android-host-smoke.mjs` with `PLAYGROUND_ACCESS_TOKEN` in the process
environment. This builds and installs the three committed starters, reads the
actual Android UI hierarchy, sends a tap through the session API, checks the
counter update, downloads PNG and APK bytes, and checks container cleanup.

1. Check `/health` for native configuration and open a device session. Confirm
   Android reaches **Ready** and the UI reports elapsed boot time.
2. Open the Java starter and select **Build and run**. Press **Add one** inside
   Android and check the on-device counter increments. Download the APK and a PNG.
3. Repeat with Kotlin and Compose, then reinstall an exported APK in a fresh
   session. End the session and check `docker ps -a --filter label=moboui.native=1`.
4. On Windows with a local SDK and WHPX, run `./scripts/android-windows-smoke.ps1`
   for a read-only AVD smoke test. This exercises a trusted Java fixture using the
   installed SDK and verifies actual Android UI input and screenshot capture.

The integrated device transport uses authenticated screenshot polling at roughly
two requests per second under favorable conditions. The optional upstream WebRTC
client connects to an independently provisioned gateway. The Docker host path
currently includes one device profile and supports Kotlin, Java, Compose and XML
through Gradle. Expo, React Native and Flutter source execution use their existing
web runtimes. APKs built elsewhere can be uploaded when ABI and Android API
requirements match. Native framework hot reload, a provisioned WebRTC video
gateway, and public multi-tenant hosting remain outside the verified flow.

## Upstream software

Android SDK, emulator and system images are downloaded separately from Google
under the Android SDK terms. Gradle is supplied by its official Docker image
under the [Gradle license](https://github.com/gradle/gradle/blob/master/LICENSE).
Existing Expo, Flutter, React Native Web, Monaco and WebRTC dependencies are
locked by their package manifests and retain their upstream license files when
installed. See the [Android Emulator CLI](https://developer.android.com/studio/run/emulator-commandline)
and [ADB documentation](https://developer.android.com/tools/adb) for runtime behavior.
