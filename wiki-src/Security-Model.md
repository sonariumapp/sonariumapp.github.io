# security model

this fork drops or hardens a few things from nuclear. here is the
honest list.

## removed

- telemetry. there is none in nuclear and none here either. no
  analytics or crash reporting libraries in the deps at all
- in app apk installs. the android build has no download and install
  apk path. when an update shows up the app opens the release page in
  your browser instead. you install it yourself
- desktop servers. mpd and discord rich presence are compiled out of
  the android build. the library code is behind cfg gates and never
  initialized on android
- p2p sync and spotify sync. both are removed. the lan sync server is
  gone too

## scoped writes

the webview downloads things (music, plugin zips). the download
command resolves the target path and refuses anything outside the
app's private data directory. it canonicalizes the parent and checks
it starts with the app data dir. so a compromised ui cannot write into
shared storage or overwrite arbitrary files. exporting a finished
download to your public downloads folder goes through the one
android bridge method that uses MediaStore, not raw file writes.

## sonarium jam

the http remote control server. see [[sonarium-jam]]. opt in, off by
default, no auth today. it filters callers by source ip and host
header: private, loopback and link local addresses only, and the host
header must be an ip or localhost. a public ip or a dns name gets a
403. that is a boundary, not a lock. do not assume it is auth.

## plugins

install plugins from the marketplace. each release is pinned with a
sha256 and the app refuses to extract a zip whose hash does not match.
themes work the same way and run as styles and limited react trees.

