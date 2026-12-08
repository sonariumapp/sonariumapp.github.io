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

the site covers the android app. the desktop port has a status page at
`/docs/desktop/`, generated from `wiki-src/Desktop.md`. it is private, not
packaged and not released, and the page carries no download link or screenshot.


## content updates

`node scripts/update-content.mjs` regenerates the changelog from the app's
`sonarium-changelog.json` and points the direct download at the newest GitHub
release APK. The `Update site content` workflow runs it every six hours and can
be dispatched manually. `download/index.html` is the clean direct-download page.
