# Building

You can build Sonarium yourself on Linux, macOS, or Windows. The Android
toolchain is the same on each.

## Prerequisites

- Node 24 or newer
- Corepack, which ships with Node, for pnpm
- Rust with the Android targets
- JDK 21
- Android SDK and NDK

Add the Rust targets:

```bash
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
```

JDK 21 must be the active Java for Gradle. Install the SDK and NDK through
Android Studio or the command-line tools.

## Build an APK

```bash
# dependencies
corepack pnpm install

# build
export ANDROID_HOME=/path/to/android-sdk
export ANDROID_SDK_ROOT=$ANDROID_HOME
export NDK_HOME=$ANDROID_HOME/ndk-bundle
corepack pnpm --filter @nuclearplayer/player tauri android build --apk --target aarch64 armv7
```

The APK lands in
`packages/player/src-tauri/gen/android/app/build/outputs/apk/`.

Debug builds are signed with the debug keystore automatically. They install
fine and behave the same, but never publish one as a release.

## Sign a release build

`tauri android build --apk` with a release profile produces unsigned APKs. Sign
them with the `generate-release` wrapper in the repo root. It runs `apksigner`
over every unsigned APK in a directory:

```bash
export KEYSTORE=/path/to/your.keystore
export KEY_ALIAS=nuclear
./generate-release <apk-output-dir>
```

It looks for `apksigner` under `$ANDROID_HOME/build-tools/36.0.0` or searches
for it. Override the path with `APKSIGNER` if needed. The keystore passphrase is
read from stdin, never from argv.

Keep the release keystore private and backed up.

## Notes

- The first build is slow. Gradle and Cargo caches make later builds much
  faster.
- If Gradle complains about Java, check that `JAVA_HOME` points at JDK 21.
- Turbo builds the webview bundles before the Android build. The pnpm filter
  handles that automatically.

## Forking Nuclear mobile

Sonarium's fork delta, notes and regeneration scripts live in a separate repo:

- GitHub: https://github.com/sonariumapp/sonarium-patches
- GitCafe: https://git.cafe/sonariumapp/sonarium-patches

Apply the delta on a new branch, not on `main`, and keep a clean checkout or
backup. The repo is archived once Sonarium 1.0.0 ships.
