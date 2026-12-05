import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';

const ROOT = process.cwd();
const WIKI = join(ROOT, 'wiki-src');

const pages = [
  { file: 'Installation.md', slug: 'installation', title: 'Installation', group: 'start', description: 'Get the APK or update with Obtainium.' },
  { file: 'Building.md', slug: 'building', title: 'Building', group: 'start', description: 'Build Sonarium from source.' },
  { file: 'Playback.md', slug: 'playback', title: 'Playback', group: 'using', description: 'How streams are resolved and played.' },
  { file: 'Plugins.md', slug: 'plugins', title: 'Plugins', group: 'using', description: 'Install plugins and write your own.' },
  { file: 'Themes.md', slug: 'themes', title: 'Themes', group: 'using', description: 'Curated themes and the community route.' },
  { file: 'Sonarium-Jam.md', slug: 'sonarium-jam', title: 'Sonarium Jam', group: 'using', description: 'Control playback from another device.' },
  { file: 'API.md', slug: 'api', title: 'HTTP API', group: 'using', description: 'The Jam API, pairing and endpoints.' },
  { file: 'FAQ.md', slug: 'faq', title: 'FAQ', group: 'reference', description: 'Short answers to common questions.' },
  { file: 'Security-Model.md', slug: 'security-model', title: 'Security model', group: 'reference', description: 'What was removed and why.' },
  { file: 'Roadmap.md', slug: 'roadmap', title: 'Roadmap', group: 'reference', description: 'Where Sonarium goes next.' },
];

const groups = [
  { id: 'start', label: 'Start here' },
  { id: 'using', label: 'Using Sonarium' },
  { id: 'reference', label: 'Reference' },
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

const renderToc = (headings) => {
  const top = headings.filter((heading) => heading.depth === 2);
  if (top.length < 2) return '';
  const items = [];
  for (const heading of headings) {
    if (heading.depth === 2) {
      items.push(`<li><a href="#${heading.id}">${heading.text}</a>`);
    } else if (heading.depth === 3 && items.length > 0) {
      items[items.length - 1] += `\n<ul><li><a href="#${heading.id}">${heading.text}</a></li></ul>`;
    }
  }
  return `      <nav class="docs-toc" aria-label="Contents">
        <h2>Contents</h2>
        <ul>${items.map((item) => `${item}</li>`).join('')}</ul>
      </nav>
`;
};

const navItems = [
  { label: 'Docs', href: '/docs/', slug: '' },
  { label: 'Install', href: '/docs/installation/', slug: 'installation' },
  { label: 'Plugins', href: '/docs/plugins/', slug: 'plugins' },
  { label: 'Themes', href: '/docs/themes/', slug: 'themes' },
  { label: 'Jam', href: '/docs/sonarium-jam/', slug: 'sonarium-jam' },
  { label: 'API', href: '/docs/api/', slug: 'api' },
  { label: 'FAQ', href: '/docs/faq/', slug: 'faq' },
  { label: 'Changelog', href: '/changelog/', slug: 'changelog' },
  { label: 'Source', href: 'https://git.cafe/sonariumapp/sonarium', external: true },
];

const nav = (active) => `
  <nav class="nav"><div class="wrap nav-inner">
    <a class="brand" href="/"><img src="/sonarium.svg" alt="" width="30" height="30"><span>Sonarium</span></a>
    <div class="nav-links">
${navItems
  .map(
    (item) =>
      `      <a href="${item.href}"${active === item.slug ? ' class="active"' : ''}${item.external ? ' class="hide-mobile"' : ''}>${item.label}</a>`,
  )
  .join('\n')}
      <button class="theme-btn" id="theme-toggle" type="button" aria-label="Toggle theme">Theme</button>
    </div>
  </div></nav>`;

const shell = ({ title, active, body, description = '' }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} — Sonarium Docs</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="/sonarium.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/docs/docs.css">
</head>
<body>
${nav(active)}
  <main class="docs-page">
${body}
    <footer class="docs-footer">
      <a href="https://git.cafe/sonariumapp/sonariumapp.github.io/blob/HEAD/wiki-src">Edit these docs</a>
      <a href="https://github.com/sonariumapp/sonarium-site/tree/main/wiki-src">GitHub mirror</a>
      <a href="/changelog/">Changelog</a>
    </footer>
  </main>
  <script>
    (function () {
      var key = 'sonarium-theme';
      var root = document.documentElement;
      var btn = document.getElementById('theme-toggle');
      var saved = localStorage.getItem(key);
      if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
      function update() {
        var t = root.dataset.theme === 'light' ? 'light' : 'dark';
        btn.textContent = t === 'light' ? 'Dark' : 'Light';
        btn.setAttribute('aria-label', 'Switch to ' + (t === 'light' ? 'dark' : 'light') + ' mode');
      }
      btn.addEventListener('click', function () {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem(key, root.dataset.theme);
        update();
      });
      update();
    })();
  </script>
</body>
</html>
`;

for (const page of pages) {
  const markdown = readFileSync(join(WIKI, page.file), 'utf8');
  const { html, headings } = renderMarkdown(markdown);
  const toc = renderToc(headings);
  const withToc = toc
    ? html.replace(/(<h2[^>]*>)/, `${toc}$1`)
    : html;
  const dir = join(ROOT, 'docs', page.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'index.html'),
    shell({
      title: page.title,
      active: page.slug,
      body: `      <h1>${page.title}</h1>\n${withToc}`,
      description: page.description,
    }),
  );
}

const lists = groups
  .map(
    (group) => `      <h2>${group.label}</h2>
      <ul class="docs-index">
${pages
  .filter((page) => page.group === group.id)
  .map(
    (page) =>
      `        <li><a href="/docs/${page.slug}/">${page.title}</a> — ${page.description}</li>`,
  )
  .join('\n')}
      </ul>`,
  )
  .join('\n');

writeFileSync(
  join(ROOT, 'docs', 'index.html'),
  shell({
    title: 'Documentation',
    active: '',
    description: 'Install, use and build Sonarium.',
    body: `      <h1>Documentation</h1>
      <p class="docs-intro">Sonarium is a mobile first music player for Android.
        Local files, downloads, playlists, lyrics and plugins. Start with
        installation, then use the sections below.</p>
${lists}`,
  }),
);

console.log(`Built ${pages.length} docs pages + landing.`);
