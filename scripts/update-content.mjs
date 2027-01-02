import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const APP = 'sonariumapp/sonarium';
const CHANGELOG_REF = process.env.SONARIUM_CHANGELOG_REF ?? 'dev';
const TOKEN = process.env.GITHUB_TOKEN;

const GITHUB_RAW = `https://raw.githubusercontent.com/${APP}/${CHANGELOG_REF}`;
const GITHUB_API = `https://api.github.com/repos/${APP}`;
const GITCAFE_RAW = `https://git.cafe/api/repos/${APP}/raw`;
const GITCAFE_API = `https://git.cafe/api/repos/${APP}`;

const CHANGELOG_SOURCES = [
  {
    name: 'git.cafe',
    url: `${GITCAFE_RAW}?ref=${CHANGELOG_REF}&path=${encodeURIComponent('packages/player/sonarium-changelog.json')}`,
  },
  {
    name: 'github',
    url: `${GITHUB_RAW}/packages/player/sonarium-changelog.json`,
  },
];

const escape = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const inline = (value) =>
  escape(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

const fetchJson = async (url, github = false) => {
  const response = await fetch(url, {
    headers: {
      Accept: github ? 'application/vnd.github+json' : 'application/json',
      'User-Agent': 'sonarium-site',
      ...(github && TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(`${url}: HTTP ${response.status}`);
  }
  return response.json();
};

const fetchFirst = async (label, sources) => {
  const errors = [];
  for (const source of sources) {
    try {
      return { source: source.name, data: await fetchJson(source.url, source.github) };
    } catch (error) {
      errors.push(`${source.name}: ${error.message}`);
      console.warn(`${label}: ${source.name} failed: ${error.message}`);
    }
  }
  throw new Error(`${label}: every source failed (${errors.join('; ')})`);
};

const betaOf = (entry) => {
  const tag = (entry.tags ?? []).find((tag) =>
    /^(?:beta\.\d+(?:\.\d+)?|\d+\.\d+\.\d+)$/.test(tag.label ?? ''),
  );
  return tag?.label ?? null;
};

const versionNumber = (label) => {
  if (label.startsWith('beta.')) {
    return Number(label.slice('beta.'.length));
  }
  const [major, minor, patch] = label.split('.').map(Number);
  return 1000 + major * 100 + (minor || 0) * 10 + (patch || 0);
};

const renderChangelog = (entries, publishedVersion = null) => {
  const groups = new Map();
  for (const entry of entries) {
    const beta = betaOf(entry);
    if (!beta) continue;
    if (!groups.has(beta)) groups.set(beta, []);
    groups.get(beta).push(entry);
  }

  const versions = [...groups.entries()]
    .map(([beta, items]) => ({
      beta,
      items,
      date: items.map((item) => item.date).sort().at(-1),
      number: versionNumber(beta),
    }))
    .sort((a, b) => b.number - a.number);

  // The changelog feed comes from the mobile app, so every generated entry is mobile.
  const platform = '<span class="tag platform mobile">mobile</span>';
  const publishedNumber = publishedVersion
    ? versionNumber(publishedVersion)
    : null;

  const sections = versions.map((version) => {
    const groupsByType = new Map();
    for (const entry of version.items) {
      const type =
        entry.type === 'feature'
          ? 'added'
          : entry.type === 'improvement'
            ? 'improved'
            : entry.type === 'security'
              ? 'security'
              : entry.type === 'fix'
                ? 'fixed'
                : null;
      if (!type) continue;
      if (!groupsByType.has(type)) groupsByType.set(type, []);
      groupsByType.get(type).push(entry.description);
    }
    const order = ['fixed', 'added', 'improved', 'security'];
    const labels = {
      fixed: 'Fixed',
      added: 'Added',
      improved: 'Improved',
      security: 'Security',
    };
    const groupHtml = order
      .filter((type) => groupsByType.has(type))
      .map(
        (type) => `      <div class="group ${type}"><h3>${labels[type]}</h3><ul>
${groupsByType
  .get(type)
  .map((description) => `        <li>${inline(description)}</li>`)
  .join('\n')}
      </ul></div>`,
      )
      .join('\n');
    const status =
      publishedVersion && version.beta === publishedVersion
        ? '<span class="tag">latest</span>'
        : publishedNumber !== null && version.number > publishedNumber
          ? '<span class="tag">unreleased</span>'
          : '';
    return `    <section class="release">
      <div class="release-head"><h2>${version.beta.startsWith('beta.') ? `1.0.0-${version.beta}` : version.beta}</h2>${platform}${status}<span class="date">${version.date}</span></div>
${groupHtml}
    </section>`;
  });

  return sections.join('\n\n');
};

const renderDesktopSection = (desktop) => {
  if (!desktop) return '';
  const checksumsUrl =
    desktop.checksumsUrl ??
    desktop.assets?.find((asset) => asset.kind === 'checksums')?.url;
  const assets = (desktop.assets ?? [])
    .map(
      (asset) => `      <div class="asset">
        <a href="${escape(asset.url)}">${escape(asset.name)}</a>
        <span class="asset-kind">${escape(asset.kind)}</span>
${asset.sha256 ? `        <code class="sha">${escape(asset.sha256)}</code>` : ''}
      </div>`,
    )
    .join('\n');

  return `  <section class="release-block">
    <div class="release-head"><h2>Sonarium Desktop ${escape(desktop.version)}</h2><span class="tag desktop">desktop beta</span></div>
    <p>First public beta of the native GPUI desktop player, packaged for Linux x86_64. macOS has a build script and Homebrew formula but is not hardware-verified here; Windows is not built yet.</p>
    <div class="assets">
${assets}
    </div>
    <h3>Install</h3>
    <p>The install script installs the AppImage to <code>~/.local/bin/sonarium</code>, verifies <code>SHA256SUMS.txt</code> when present and writes the desktop entry and icon:</p>
    <pre><code>${escape(desktop.installScript)}</code></pre>
    <p>Or download a package above and verify it against <a href="${escape(checksumsUrl ?? desktop.releaseUrl)}">SHA256SUMS.txt</a>; see the <a href="/docs/installation/#desktop-beta">desktop install notes</a>. Arch/AUR recipes are <code>sonarium-desktop-bin</code> and <code>sonarium-desktop</code> (VAUR works as a drop-in when AUR is unreachable). Homebrew on Linux and macOS: <code>brew tap sonariumapp/tap &amp;&amp; brew install sonarium</code>. Gentoo, Void and Nix recipes live in the desktop repo; macOS builds <code>Sonarium.app</code>, <code>.zip</code> and <code>.dmg</code> with <code>packaging/macos/build-macos.sh</code>.</p>
    <p><strong>snap is not supported.</strong> Migrating off snap? Use <a href="https://github.com/popey/unsnap">unsnap</a> or an active fork (<a href="https://github.com/ptrlow1/unsnap">ptrlow1</a>, <a href="https://github.com/robje/unsnap">robje</a>) to move to Flatpak.</p>
    <div class="links"><a href="${escape(desktop.releaseUrl)}">GitHub release</a> · <a href="${escape(desktop.releaseNotesUrl)}">Release notes</a> · <a href="https://github.com/sonariumapp/sonarium-desktop/issues">Report an issue</a> · <a href="/changelog/">Changelog</a></div>
  </section>`;
};

const renderDownloadPage = (data, mirrors, desktop = null) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Download Sonarium</title>
<link rel="canonical" href="https://sonariumapp.github.io/download/">
<link rel="icon" href="/sonarium.svg" type="image/svg+xml">
<style>
  @font-face{font-family:'Bricolage Grotesque';src:url('/assets/fonts/bricolage-grotesque-800.woff2') format('woff2');font-weight:800;font-style:normal;font-display:swap}
  @font-face{font-family:'DM Sans';src:url('/assets/fonts/dm-sans-400.woff2') format('woff2');font-weight:400;font-style:normal;font-display:swap}
  @font-face{font-family:'DM Sans';src:url('/assets/fonts/dm-sans-700.woff2') format('woff2');font-weight:700;font-style:normal;font-display:swap}
  :root{--bg:#0b111b;--bg-soft:#101827;--bg-card:#141f2f;--text:#eef4fc;--muted:#9fb0c4;--line:#2a3a52;--edge:#05080d;--accent:#d7263d;--radius:8px;--font-body:'DM Sans',ui-sans-serif,system-ui,sans-serif;--font-heading:'Bricolage Grotesque',sans-serif}
  *{box-sizing:border-box;margin:0}
  body{font-family:var(--font-body);background:var(--bg);color:var(--text);min-height:100vh;padding:24px;line-height:1.6;-webkit-font-smoothing:antialiased}
  a{color:var(--accent)}
  .card{width:820px;max-width:100%;margin:32px auto;background:var(--bg-card);border:2px solid var(--line);border-radius:var(--radius);padding:32px;box-shadow:8px 8px 0 var(--edge)}
  .brand{display:flex;align-items:center;gap:10px;font-family:var(--font-heading);font-weight:800;font-size:1.1rem;margin-bottom:22px;color:var(--text);text-decoration:none}
  .brand img{width:30px;height:30px}
  h1{font-family:var(--font-heading);font-size:clamp(1.9rem,6vw,2.6rem);line-height:1;letter-spacing:-.035em;margin-bottom:10px}
  h2{font-family:var(--font-heading);font-size:1.5rem;line-height:1.1;letter-spacing:-.02em}
  h3{font-family:var(--font-heading);font-size:1.15rem;letter-spacing:-.02em;margin:22px 0 8px}
  p{color:var(--muted);font-size:.95rem;margin-bottom:14px}
  .release-block + .release-block{margin-top:28px;padding-top:28px;border-top:2px solid var(--line)}
  .release-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}
  .tag{font-size:.7rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border:2px solid var(--line);border-radius:4px;padding:2px 8px;color:var(--muted)}
  .tag.latest{border-color:var(--accent);background:var(--accent);color:#fff}
  .tag.desktop{border-style:dashed;color:var(--text)}
  .mirrors{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
  .mirrors a{display:flex;align-items:center;justify-content:center;min-height:44px;padding:10px 14px;border:2px solid var(--line);border-radius:var(--radius);font-weight:700;font-size:.9rem;text-decoration:none;color:var(--text);background:transparent}
  .mirrors a:first-child{background:var(--accent);border-color:var(--edge);color:#fff;box-shadow:4px 4px 0 var(--edge)}
  .mirrors a:hover{transform:translate(2px,2px)}
  .mirrors a:first-child:hover{box-shadow:none}
  .assets{display:grid;gap:8px;margin-bottom:16px}
  .asset{background:var(--bg-soft);border:2px solid var(--line);border-radius:var(--radius);padding:10px 12px}
  .asset a{font-weight:700;font-size:.88rem;color:var(--text);text-decoration:none;overflow-wrap:anywhere}
  .asset a:hover{text-decoration:underline;text-underline-offset:3px}
  .asset-kind{display:block;color:var(--muted);font-size:.76rem;margin-top:2px}
  code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.82em;background:var(--bg);border:1px solid var(--line);padding:1px 5px;border-radius:4px;color:var(--text);overflow-wrap:anywhere}
  .sha{display:block;margin-top:6px;font-size:.7rem;line-height:1.5}
  pre{background:var(--bg);border:2px solid var(--line);border-radius:var(--radius);padding:10px 12px;overflow-x:auto;margin-bottom:14px}
  pre code{background:none;border:0;padding:0;font-size:.78rem;line-height:1.5}
  small{color:var(--muted);font-size:.78rem;line-height:1.6;display:block}
  .links{margin-top:10px;font-size:.85rem;color:var(--muted)}
  .links a{font-weight:700}
  .footer{margin-top:24px;padding-top:14px;border-top:2px solid var(--line);font-size:.82rem;color:var(--muted)}
  .footer-meta{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:.75rem;color:var(--muted)}
  @media(max-width:560px){.card{padding:24px}.mirrors{grid-template-columns:1fr}}
</style>
</head>
<body><main class="card">
  <a class="brand" href="/"><img src="/sonarium.svg" alt="" width="30" height="30"><span>Sonarium</span></a>
  <h1>Download Sonarium</h1>
  <p>Sonarium for Android and the Sonarium Desktop beta. Pick a direct link below and verify checksums before installing.</p>

  <section class="release-block">
    <div class="release-head"><h2>Sonarium ${escape(data.version)}</h2><span class="tag latest">Android release</span></div>
    <p>Signed APK for Android, universal <code>arm64-v8a</code> and <code>armeabi-v7a</code>.</p>
    <div class="mirrors">
${mirrors
  .map(
    (mirror) =>
      `      <a href="${escape(mirror.url)}">Download from ${escape(mirror.name)}</a>`,
  )
  .join('\n')}
    </div>
    <small>${escape(data.apkName)} · ${Math.round(data.size / 1024 / 1024)} MB${data.sha256 ? ` · sha256 <code>${escape(data.sha256)}</code>` : ''}</small>
    <div class="links"><a href="${escape(data.gitcafe.releaseUrl ?? data.pageUrl)}">Release notes on GitCafe</a>${
      data.github.releaseUrl
        ? ` · <a href="${escape(data.github.releaseUrl)}">GitHub mirror</a>`
        : ''
    } · <a href="/docs/installation/">Android install guide</a></div>
  </section>
${renderDesktopSection(desktop)}
  <div class="footer"><a href="/">Home</a> · <a href="/docs/">Docs</a> · <a href="/changelog/">Changelog</a><div class="footer-meta"><span>2026 - 2027 Sonarium</span><span>AGPL-3.0-only · private music player for Android and desktop</span></div></div>
</main></body></html>
`;

const updateChangelog = async (publishedVersion = null) => {
  const { source, data: entries } = await fetchFirst(
    'changelog',
    CHANGELOG_SOURCES,
  );
  const page = join(ROOT, 'changelog/index.html');
  const html = readFileSync(page, 'utf8');
  const start = '<!-- AUTO-CHANGELOG:START -->';
  const end = '<!-- AUTO-CHANGELOG:END -->';
  const startIndex = html.indexOf(start);
  const endIndex = html.indexOf(end);
  if (startIndex === -1 || endIndex === -1) {
    throw new Error('changelog page is missing AUTO-CHANGELOG markers');
  }
  const body = renderChangelog(entries, publishedVersion);
  const next = `${html.slice(0, startIndex + start.length)}\n${body}\n${html.slice(endIndex)}`;
  if (next !== html) {
    writeFileSync(page, next);
    console.log(`changelog updated from ${source} (${entries.length} entries)`);
  } else {
    console.log(`changelog unchanged (${source})`);
  }
};

const tagOf = (release) => release.tag_name ?? release.tagName;
const pageUrlOf = (release, forge) =>
  release.html_url ??
  release.htmlUrl ??
  (forge === 'git.cafe'
    ? `https://git.cafe/${APP}/releases/tag/${tagOf(release)}`
    : `https://github.com/${APP}/releases/tag/${tagOf(release)}`);

const assetUrl = (release, asset, forge) => {
  if (asset.browser_download_url) return asset.browser_download_url;
  if (asset.downloadUrl) return asset.downloadUrl;
  if (forge === 'git.cafe' && release.id && asset.id) {
    return `${GITCAFE_API}/releases/${release.id}/assets/${asset.id}/download`;
  }
  return null;
};

const digestOf = (asset) =>
  (asset.digest ?? asset.sha256 ?? '').replace(/^sha256:/, '') || null;

const normalizeRelease = (release, forge) => {
  const assets = [];

  for (const asset of release.assets ?? []) {
    if (!/\.apk$/i.test(asset.name ?? '')) continue;
    const url = assetUrl(release, asset, forge);
    if (!url) continue;
    assets.push({
      name: asset.name,
      size: asset.size,
      sha256: digestOf(asset),
      url,
      source: forge,
    });
  }

  for (const asset of release.githubAssets ?? []) {
    if (!/\.apk$/i.test(asset.name ?? '') || !asset.downloadUrl) continue;
    assets.push({
      name: asset.name,
      size: asset.size,
      sha256: digestOf(asset),
      url: asset.downloadUrl,
      source: 'github',
    });
  }

  return {
    tag: tagOf(release),
    name: release.name,
    draft: Boolean(release.draft),
    prerelease: Boolean(release.prerelease),
    publishedAt: release.published_at ?? release.publishedAt ?? null,
    pages: { [forge]: pageUrlOf(release, forge) },
    assets,
  };
};

const mergeReleases = (source, releases, into) => {
  for (const release of releases) {
    const normalized = normalizeRelease(release, source);
    if (!normalized.tag) continue;
    const existing = into.get(normalized.tag);
    if (!existing) {
      into.set(normalized.tag, normalized);
      continue;
    }
    existing.pages = { ...existing.pages, ...normalized.pages };
    for (const asset of normalized.assets) {
      const sameUrl = existing.assets.find((item) => item.url === asset.url);
      if (sameUrl) {
        sameUrl.sha256 ??= asset.sha256;
        continue;
      }
      const sameName = existing.assets.find(
        (item) => item.name === asset.name && item.source === asset.source,
      );
      if (sameName) {
        sameName.sha256 ??= asset.sha256;
        continue;
      }
      existing.assets.push(asset);
    }
  }
};

const collectReleases = async () => {
  const sources = [
    {
      name: 'git.cafe',
      url: `${GITCAFE_API}/releases?limit=20`,
    },
    {
      name: 'github',
      url: `${GITHUB_API}/releases?per_page=20`,
      github: true,
    },
  ];

  const byTag = new Map();
  const errors = [];
  for (const source of sources) {
    try {
      const payload = await fetchJson(source.url, source.github);
      const releases = Array.isArray(payload) ? payload : (payload.items ?? []);
      mergeReleases(source.name, releases, byTag);
      console.log(`releases: read ${releases.length} from ${source.name}`);
    } catch (error) {
      errors.push(`${source.name}: ${error.message}`);
      console.warn(`releases: ${source.name} failed: ${error.message}`);
    }
  }

  if (byTag.size === 0) {
    throw new Error(`no releases from any source (${errors.join('; ')})`);
  }

  return [...byTag.values()]
    .filter((release) => !release.draft)
    .sort(
      (a, b) =>
        new Date(b.publishedAt ?? 0).getTime() -
        new Date(a.publishedAt ?? 0).getTime(),
    );
};

const pickRelease = (releases) => {
  for (const release of releases) {
    if (release.assets.length === 0) continue;
    const primary =
      release.assets.find((asset) => asset.source === 'git.cafe') ??
      release.assets[0];
    return { release, primary };
  }
  return null;
};

const readDesktopRelease = () => {
  try {
    const current = JSON.parse(readFileSync(join(ROOT, 'releases.json'), 'utf8'));
    return current.desktop ?? null;
  } catch {
    return null;
  }
};

const updateDownload = async () => {
  const releases = await collectReleases();
  const latest = releases[0] ?? null;
  const picked = pickRelease(releases);
  if (!picked || picked.release.tag !== latest?.tag) {
    console.warn('latest published release has no APK asset; keeping the old download');
    return latest?.tag.replace(/^v/, '') ?? null;
  }

  const desktop = readDesktopRelease();
  const { release } = picked;
  let primary = picked.primary;
  // GitCafe can hold a draft while GitHub is already published; a 404 there
  // must not become the site's download button.
  const reachable = async (url) => {
    try {
      const response = await fetch(url, {
        method: 'HEAD',
        redirect: 'follow',
        signal: AbortSignal.timeout(15000),
      });
      return response.ok;
    } catch {
      return false;
    }
  };
  if (primary.source === 'git.cafe' && !(await reachable(primary.url))) {
    const github = release.assets.find((asset) => asset.source === 'github');
    if (github) {
      primary = github;
    }
  }
  const mirrors = [];
  for (const asset of release.assets) {
    if (mirrors.some((mirror) => mirror.url === asset.url)) continue;
    if (!(await reachable(asset.url))) continue;
    mirrors.push({
      name: asset.source === 'git.cafe' ? 'GitCafe' : 'GitHub',
      url: asset.url,
    });
  }

  const data = {
    version: release.tag.replace(/^v/, ''),
    tag: release.tag,
    apkName: primary.name,
    apkUrl: primary.url,
    size: primary.size,
    sha256: primary.sha256,
    publishedAt: release.publishedAt,
    pageUrl:
      primary.source === 'github'
        ? release.pages.github
        : (release.pages['git.cafe'] ?? release.pages.github),
    gitcafe: {
      releaseUrl: release.pages['git.cafe'] ?? null,
      apkUrl: release.assets.find((asset) => asset.source === 'git.cafe')?.url ?? null,
    },
    github: {
      releaseUrl: release.pages.github ?? null,
      apkUrl: release.assets.find((asset) => asset.source === 'github')?.url ?? null,
    },
    mirrors,
    ...(desktop ? { desktop } : {}),
  };

  writeFileSync(join(ROOT, 'releases.json'), JSON.stringify(data, null, 2) + '\n');
  writeFileSync(
    join(ROOT, 'download/index.html'),
    renderDownloadPage(data, mirrors, desktop),
  );
  console.log(
    `download points at ${data.tag} (${primary.name}, ${primary.source})`,
  );
  return data.version;
};

let publishedVersion = null;
try {
  publishedVersion = await updateDownload();
} catch (error) {
  console.error(`download update failed: ${error.message}`);
}
try {
  await updateChangelog(publishedVersion);
} catch (error) {
  console.error(`changelog update failed: ${error.message}`);
}
