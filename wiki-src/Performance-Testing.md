# Performance testing

How to measure startup and memory on a real Android device, and what Sonarium does to stay fast on low-end phones.

## What to measure

Performance claims should come from a real device. Emulators are useful for UI checks, but startup, memory pressure, WebView behavior, and audio focus are not representative.

The repeatable baseline is `scripts/perf-benchmark.py` in the Sonarium source. It uses only `adb` and Python and writes JSON/Markdown reports under `/tmp/opencode/sonarium-perf/`.

```sh
python3 scripts/perf-benchmark.py --serial <device-serial> --rounds 3 --label before
python3 scripts/perf-benchmark.py --serial <device-serial> --rounds 3 --label after --baseline /tmp/opencode/sonarium-perf/<serial>-before.json
```

It measures:

- **Cold start** — `am start -W` after force-stop.
- **Warm resume** — HOME then relaunch.
- **Content-ready** — the WebView marker when the build emits it.
- **Idle PSS/RSS** — process memory after the app settles, including the WebView sandbox process when it uses the app package name.

Compare the same build type (debug vs debug, release vs release). A debug build is useful for spotting regressions, not for publishing release numbers.

## What good looks like

- Cold start and warm resume do not regress between comparable builds.
- Idle PSS stays stable after launch (no steady climb while idle).
- Scrolling the Dashboard, Library, and Queue does not stutter or drop input.
- Playback keeps working with the screen off, during route changes, and when battery saver is on.
- No crashes, ANRs, or fatal logcat errors during the run.

The startup/PSS script is only a smoke signal. For scroll jank, also capture a Perfetto/WebView trace while scrolling the real screens you care about.

## Performance mode

Sonarium has a **Performance mode** setting (Settings -> Appearance). It is meant for low-end devices and for users who prefer responsiveness over visual effects.

When performance mode is active, Sonarium reduces work:

- Disables non-essential motion and animated utilities.
- Flattens heavy visual effects (shadows/blur/backdrop effects where safe).
- Uses plain image rendering paths instead of motion image reveals.
- Limits Dashboard shelves/items and avoids mounting non-essential dashboard sections.
- Skips background stream prefetch.
- Uses cheaper list rendering for long rows (offscreen content can be skipped).

On low-RAM devices, Sonarium can enable performance mode automatically once. If you turn it off, that choice is kept.

## Battery saver

When Android battery saver / power-save mode is active, Sonarium automatically applies performance-mode behavior. This is intentional: battery saver already signals that the device should spend fewer CPU/GPU cycles.

Battery saver detection also disables non-essential motion. Your manual Performance mode setting is not overwritten; Sonarium just behaves conservatively while power save is active.

## Normal usage

Normal mode should still be efficient. Recent changes also reduce normal-mode cost without changing functionality:

- Query cache limits to avoid unbounded in-memory growth.
- Background stream prefetch is capped and skipped on data-saver / very slow connections.
- Native Android audio engine is built in when available (no toggle).
- WebView/image work is trimmed when the system reports memory pressure.

## Manual device checklist

1. Install the APK on a real device and launch it cold.
2. Open Dashboard, scroll top to bottom, then switch to Library/Queue/Search.
3. Start playback, lock/unlock the screen, and verify controls still respond.
4. Enable battery saver and confirm animations/effects are reduced.
5. Check `adb logcat` for crashes/ANRs during the run.

```sh
adb -s <serial> install -r path/to/Sonarium-debug.apk
adb -s <serial> shell am force-stop com.sonarium.app
adb -s <serial> shell am start -W -n com.sonarium.app/com.sonarium.app.MainActivity
adb -s <serial> logcat -d | rg "FATAL EXCEPTION|ANR in|com.sonarium.app"
```
