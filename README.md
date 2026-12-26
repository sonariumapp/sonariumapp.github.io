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

the site covers the android app. desktop builds stay private and are not
published; desktop-only services, packaging and window code were removed from
the app tree in 1.0.8. The site lists desktop as a private build with no
download link.


## content updates

`npm run build-docs` regenerates the rendered docs under `docs/` from
`wiki-src/`. `node scripts/update-content.mjs` regenerates the changelog from
the app's `sonarium-changelog.json`, updates `releases.json` and points the
direct download at the newest release APK. It reads the changelog from GitCafe
first with raw GitHub fallback, and prefers GitCafe release assets when
reachable, falling back to GitHub. The `Update site content` workflow runs it
hourly (minute 17) and can be dispatched manually. `download/index.html` is the
clean direct-download page.
