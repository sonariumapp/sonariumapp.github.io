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
corepack pnpm --filter @nuclearplayer/player tauri android build --apk
```

The APK lands in
`packages/player/src-tauri/gen/android/app/build/outputs/apk/` and is named
`Sonarium-<version>-<abi>-<distribution>-<build>.apk`.

If the Node Tauri CLI cannot load its native binding, the same build works
through Cargo:

```bash
cd packages/player
cargo tauri android build --debug --apk
```

Debug builds (the default) are signed with the debug keystore automatically.
They install fine and behave the same.

## Sign a release build

Release APKs are signed by Gradle when the release signing environment is
present. The keystore and credentials are never committed. Set:

```bash
export SONARIUM_KEYSTORE_PATH=/absolute/path/to/sonarium-release.keystore
export SONARIUM_KEYSTORE_PASSWORD=...
export SONARIUM_KEY_ALIAS=sonarium
export SONARIUM_KEY_PASSWORD=...
corepack pnpm --filter @nuclearplayer/player tauri android build --apk
```

If the keystore file or any variable is missing, the release build is left
unsigned instead of failing, so local and debug builds keep working. Verify a
signed APK with:

```bash
"$ANDROID_HOME/build-tools/<version>/apksigner" verify --print-certs <apk>
```

For older unsigned artifacts, the `generate-release` wrapper can still sign
them post-build. It reads the passphrase from stdin, never from argv.

Keep your release keystore private and backed up. The debug keystore is for
development only; never ship a debug-signed APK as a release.

## Android version code

Tauri derives `versionCode` from the semver version but ignores prerelease
suffixes, so `1.0.0-beta.1` and `1.0.0-beta.2` both got `1000000`.
`bundle.android.versionCode` in `tauri.conf.json` overrides it. Bump that value
for every release and keep it above the last shipped code; the Gradle build
fails if it is `1000000` or lower.

## Notes

- The first build is slow. Gradle and Cargo caches make later builds much
  faster.
- If Gradle complains about Java, check that `JAVA_HOME` points at JDK 21.
- Turbo builds the WebView bundles before the Android build. The pnpm filter
  handles that automatically.

## Forking Nuclear mobile

Sonarium's fork delta, notes and regeneration scripts live in a separate repo:

- GitHub: https://github.com/sonariumapp/sonarium-patches
- GitCafe: https://git.cafe/sonariumapp/sonarium-patches

Apply the delta on a new branch, not on `main`, and keep a clean checkout or
backup. The repo is archived since Sonarium 1.0.0 shipped; the patches stay
readable but no new deltas are added.
