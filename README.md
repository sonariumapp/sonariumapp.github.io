# sonarium site

static landing page for github pages.

## publish

org pages (recommended): create a repo named `sonariumapp.github.io` in the
sonariumapp org, push these files to its `main` branch. site goes live at
https://sonariumapp.github.io

want https://sonarium.github.io instead? that needs a user or org literally
named `sonarium` — then push this same content to their `sonarium.github.io`
repo.

## files

- index.html — the whole page, no frameworks, no build step
- sonarium.svg — the bat mark (copy from the app repo assets/)

## update rule

when the app changes in a way users can see (f-droid live, new flavor,
new feature), update the bullets here in the same commit.


## platforms

the site covers the android app and Sonarium Desktop. Android remains the stable
mobile release. Sonarium Desktop 1.0.0-beta.1 is the first public beta of the
separate native GPUI app in `sonarium-desktop`, packaged for Linux x86_64. The
desktop page at `/docs/desktop/` is generated from `wiki-src/Desktop.md`.

## content updates

`node scripts/update-content.mjs` regenerates the changelog from the app's
`sonarium-changelog.json` and points the direct download at the newest GitHub
release APK. The `desktop` block in `releases.json` is preserved across runs and
rendered on `download/index.html` next to the Android release. `node
scripts/build-docs.mjs` regenerates the rendered docs. The `Update site content`
workflow runs it every six hours and can be dispatched manually.
`download/index.html` is the download page.
