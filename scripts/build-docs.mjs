import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { marked } from 'marked';

const ROOT = process.cwd();
const WIKI = join(ROOT, 'wiki-src');
const CSS_HREF = `/docs/docs.css?v=${createHash('sha1')
  .update(readFileSync(join(ROOT, 'docs/docs.css')))
  .digest('hex')
  .slice(0, 10)}`;

const pages = [
  { file: 'Installation.md', slug: 'installation', title: 'Installation', group: 'start', description: 'Get the APK or update with Obtainium.' },
  { file: 'Building.md', slug: 'building', title: 'Building', group: 'start', description: 'Build Sonarium from source.' },
  { file: 'Desktop.md', slug: 'desktop', title: 'Desktop', group: 'start', description: 'Sonarium Desktop 1.0.0-beta.1, Linux packages, install script and beta caveats.' },
  { file: 'Playback.md', slug: 'playback', title: 'Playback', group: 'using', description: 'How a track gets from a search result to sound on Android.' },
  { file: 'Performance-Testing.md', slug: 'performance-testing', title: 'Performance testing', group: 'using', description: 'Measure startup, memory, and performance mode behavior on Android.' },
  { file: 'Plugins.md', slug: 'plugins', title: 'Plugins', group: 'using', description: 'Install plugins and write your own.' },
  { file: 'Themes.md', slug: 'themes', title: 'Themes', group: 'using', description: 'Curated themes and the community route.' },
  { file: 'Sonarium-Jam.md', slug: 'sonarium-jam', title: 'Sonarium Jam', group: 'using', description: 'Control playback from another device.' },
  { file: 'Discord-RPC.md', slug: 'discord-rpc', title: 'Sonarium Mobile RPC', group: 'using', description: 'Android-only now-playing plugin for Discord Rich Presence and Fluxer/Stoat custom status.' },
  { file: 'Desktop-RPC.md', slug: 'desktop-rpc', title: 'Sonarium Desktop RPC', group: 'using', description: 'Desktop now-playing Discord Rich Presence notes for the native app and compatible clients.' },
  { file: 'API.md', slug: 'api', title: 'HTTP API', group: 'using', description: 'The Jam API, pairing and endpoints.' },
  { file: 'FAQ.md', slug: 'faq', title: 'FAQ', group: 'reference', description: 'Short answers to common questions.' },
  { file: 'Security-Model.md', slug: 'security-model', title: 'Security model', group: 'reference', description: 'The trust boundary and what it enforces.' },
  { file: 'TRUST.md', slug: 'trust', title: 'Trust', group: 'reference', description: 'Antivirus warnings, permissions and verifying the APK.' },
  { file: 'Removed-Features.md', slug: 'removed-features', title: 'Removed features', group: 'reference', description: 'What was removed from upstream and why.' },
  { file: 'Roadmap.md', slug: 'roadmap', title: 'Roadmap', group: 'reference', description: 'Where Sonarium goes next.' },
  { file: 'Contributing.md', slug: 'contributing', title: 'Contributing', group: 'community', description: 'Help with code, testing, translations and docs.' },
];

const groups = [
  { id: 'start', label: 'Start here' },
  { id: 'using', label: 'Using Sonarium' },
  { id: 'reference', label: 'Reference' },
  { id: 'community', label: 'Community' },
];

const byFile = new Map(pages.map((page) => [page.file.replace(/\.md$/, '').toLowerCase(), page]));

const wikiLink = (target) => {
  const key = target.trim().toLowerCase();
  if (key === 'home') return { href: '/docs/', label: 'Documentation' };
  const page = byFile.get(key);
  if (!page) return { href: `/docs/${key}/`, label: target };
  return { href: `/docs/${page.slug}/`, label: page.title };
};

const preprocess = (markdown) =>
  markdown.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => {
    const link = wikiLink(target);
    return `[${label ?? link.label}](${link.href})`;
  });

const slugify = (text, used) => {
  const base = text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  let id = base || 'section';
  let n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
};

const stripTitle = (markdown) => markdown.replace(/^\s*#\s+[^\n]+\n+/, '');

const renderMarkdown = (markdown) => {
  let html = marked.parse(preprocess(stripTitle(markdown)), { gfm: true, breaks: false });
  const headings = [];
  const used = new Set();
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, depth, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').trim();
    const id = slugify(text, used);
    headings.push({ depth: Number(depth), text, id });
    return `<h${depth} id="${id}">${inner}</h${depth}>`;
  });
  return { html, headings };
};

const navItems = [
  { label: 'Home', href: '/', slug: 'home' },
  { label: 'Docs', href: '/docs/', slug: '' },
  { label: 'Changelog', href: '/changelog/', slug: 'changelog' },
  { label: 'Source', href: 'https://git.cafe/sonariumapp/sonarium', external: true },
];

const nav = (active) => `
  <nav class="nav"><div class="wrap nav-inner">
    <a class="brand" href="/"><img src="/sonarium.svg" alt="" width="30" height="30"><span>Sonarium</span></a>
    <div class="nav-links">
${navItems
  .map((item) => {
    const current = active === item.slug;
    const classes = [current && 'active', item.external && 'hide-mobile'].filter(Boolean);
    const classAttr = classes.length ? ` class="${classes.join(' ')}"` : '';
    const currentAttr = current ? ' aria-current="page"' : '';
    return `      <a href="${item.href}"${classAttr}${currentAttr}>${item.label}</a>`;
  })
  .join('\n')}
    </div>
    <button class="theme-btn" id="theme-toggle" type="button" aria-label="Toggle theme">Theme</button>
  </div></nav>`;

const navGroups = (active, headings) =>
  groups
    .map(
      (group) => `        <div class="docs-nav-group">
          <p class="docs-nav-label">${group.label}</p>
          <ul class="docs-nav">
${pages
  .filter((page) => page.group === group.id)
  .map((page) => {
    const current = page.slug === active;
    const sub =
      current && headings.length
        ? `            <ul class="docs-subnav">
${headings
  .filter((heading) => heading.depth === 2)
  .map((heading) => `              <li><a href="#${heading.id}">${heading.text}</a></li>`)
  .join('\n')}
            </ul>`
        : '';
    return `            <li><a href="/docs/${page.slug}/"${current ? ' class="active" aria-current="page"' : ''}>${page.title}</a>${sub ? `\n${sub}` : ''}</li>`;
  })
  .join('\n')}
          </ul>
        </div>`,
    )
    .join('\n');

const sidebar = (active, headings) => `
    <aside class="docs-sidebar" aria-label="Documentation">
      <div class="docs-sidebar-inner">
        <a class="docs-sidebar-home" href="/docs/"${active === '' ? ' aria-current="page"' : ''}>Documentation</a>
${navGroups(active, headings)}
        <div class="docs-sidebar-meta">
          <a href="/changelog/">Changelog</a>
          <a href="/docs/contributing/">Contributing</a>
          <a href="https://git.cafe/sonariumapp/sonarium">Source</a>
        </div>
      </div>
    </aside>`;

const mobileNav = (active, headings) => `
    <details class="docs-mobile-nav">
      <summary>Docs menu</summary>
      <div class="docs-mobile-nav-inner">
${navGroups(active, headings)}
      </div>
    </details>`;

const pager = (active) => {
  const index = pages.findIndex((page) => page.slug === active);
  if (index === -1) return '';
  const previous = pages[index - 1];
  const next = pages[index + 1];
  const link = (page, direction) =>
    page
      ? `        <a class="docs-pager-link docs-pager-${direction}" href="/docs/${page.slug}/">
          <span>${direction === 'prev' ? 'Previous' : 'Next'}</span>
          <strong>${page.title}</strong>
        </a>`
      : '';
  return `      <nav class="docs-pager" aria-label="Pages">
${[link(previous, 'prev'), link(next, 'next')].filter(Boolean).join('\n')}
      </nav>`;
};

const shell = ({ title, active, body, description = '', headings = [], wide = false }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} — Sonarium Docs</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="/sonarium.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${CSS_HREF}">
</head>
<body>
${nav(active)}
  <main class="docs-page${wide ? ' docs-page-wide' : ''}">
${wide ? '' : `${mobileNav(active, headings)}\n${sidebar(active, headings)}`}
    <div class="docs-main">
${body}
      <footer class="docs-footer">
        <div class="docs-footer-inner">
          <div>
            <div class="docs-footer-brand">Sonarium</div>
            <div class="docs-footer-tagline">private music player for Android and desktop.</div>
          </div>
          <div class="docs-footer-links">
            <a href="https://git.cafe/sonariumapp/sonarium">GitCafe</a>
            <a href="https://github.com/sonariumapp/sonarium">GitHub</a>
            <a href="https://git.cafe/sonariumapp/sonarium/releases">Releases</a>
            <a href="/docs/desktop/">Desktop</a>
            <a href="/docs/contributing/">Contributing</a>
            <a href="/changelog/">Changelog</a>
            <a href="https://github.com/sonariumapp/sonarium/blob/dev/LICENSE">License</a>
            <a href="https://git.cafe/sonariumapp/sonariumapp.github.io/blob/HEAD/wiki-src">Edit these docs</a>
            <a href="https://github.com/sonariumapp/sonariumapp.github.io/tree/main/wiki-src">GitHub mirror</a>
          </div>
        </div>
        <div class="docs-footer-meta">
          <span>2026 - 2027 Sonarium</span>
          <span>AGPL-3.0-only · not affiliated with NuclearPlayer</span>
        </div>
      </footer>
    </div>
  </main>
  <script>
    (function () {
      var key = 'sonarium-theme';
      var root = document.documentElement;
      var btn = document.getElementById('theme-toggle');
      var storage = null;
      try { storage = window.localStorage; } catch (error) { storage = null; }
      var saved = null;
      if (storage) {
        try { saved = storage.getItem(key); } catch (error) { saved = null; }
      }
      if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
      if (!btn) return;
      function update() {
        var t = root.dataset.theme === 'light' ? 'light' : 'dark';
        btn.textContent = t === 'light' ? 'Dark' : 'Light';
        btn.setAttribute('aria-label', 'Switch to ' + (t === 'light' ? 'dark' : 'light') + ' mode');
      }
      btn.addEventListener('click', function () {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        if (storage) {
          try { storage.setItem(key, root.dataset.theme); } catch (error) {}
        }
        update();
      });
      update();
    })();
    (function () {
      var input = document.getElementById('docs-filter');
      if (!input) return;
      var empty = document.getElementById('docs-empty');
      input.addEventListener('input', function () {
        var query = input.value.trim().toLowerCase();
        var visible = 0;
        var groups = document.querySelectorAll('.docs-group');
        for (var i = 0; i < groups.length; i++) {
          var group = groups[i];
          var groupVisible = false;
          var cards = group.querySelectorAll('.docs-card');
          for (var j = 0; j < cards.length; j++) {
            var card = cards[j];
            var match = !query || card.textContent.toLowerCase().indexOf(query) !== -1;
            card.hidden = !match;
            if (match) {
              groupVisible = true;
              visible += 1;
            }
          }
          group.hidden = !groupVisible;
        }
        if (empty) empty.hidden = visible !== 0;
      });
    })();
  </script>
</body>
</html>
`;

for (const page of pages) {
  const markdown = readFileSync(join(WIKI, page.file), 'utf8');
  const { html, headings } = renderMarkdown(markdown);
  const dir = join(ROOT, 'docs', page.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'index.html'),
    shell({
      title: page.title,
      active: page.slug,
      headings,
      description: page.description,
      body: `      <div class="docs-crumbs"><a href="/docs/">Docs</a><span>/</span><span>${page.title}</span></div>
      <header class="docs-article-head">
        <h1>${page.title}</h1>
        <p class="docs-lede">${page.description}</p>
      </header>
${html}${pager(page.slug)}`,
    }),
  );
}

const cards = (group) => `      <section class="docs-group">
        <h2>${group.label}</h2>
        <div class="docs-cards">
${pages
  .filter((page) => page.group === group.id)
  .map(
    (page) => `          <a class="docs-card" href="/docs/${page.slug}/">
            <strong>${page.title}</strong>
            <span>${page.description}</span>
          </a>`,
  )
  .join('\n')}
        </div>
      </section>`;

writeFileSync(
  join(ROOT, 'docs', 'index.html'),
  shell({
    title: 'Documentation',
    active: '',
    wide: true,
    description: 'Install, use and build Sonarium.',
    body: `      <header class="docs-landing-head">
        <h1>Documentation</h1>
        <p class="docs-lede">Sonarium is a private music player for Android and desktop. Local files, downloads, playlists, lyrics, plugins and native Media3 playback. Sonarium Desktop 1.0.0-beta.1 is the first public desktop beta for Linux x86_64.</p>
      </header>

      <div class="docs-quick">
        <a class="docs-quick-card" href="/docs/installation/">
          <strong>Install the APK</strong>
          <span>Download the signed release, or update with Obtainium.</span>
        </a>
        <a class="docs-quick-card" href="/docs/desktop/">
          <strong>Desktop beta</strong>
          <span>Linux packages, install script and 1.0.0-beta.1 caveats.</span>
        </a>
        <a class="docs-quick-card" href="/docs/building/">
          <strong>Build from source</strong>
          <span>Node, Rust, JDK 21, Android SDK and NDK.</span>
        </a>
      </div>

      <label class="docs-search">
        <span>Search docs</span>
        <input id="docs-filter" type="search" placeholder="Filter pages by name or topic" autocomplete="off">
      </label>

      <div class="docs-groups">
${groups.map(cards).join('\n')}
      </div>
      <p class="docs-empty" id="docs-empty" hidden>No pages match that search.</p>`,
  }),
);

console.log(`Built ${pages.length} docs pages + landing.`);
