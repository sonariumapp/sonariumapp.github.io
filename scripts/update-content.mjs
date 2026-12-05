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
    /^beta\.\d+(?:\.\d+)?$/.test(tag.label ?? ''),
  );
  return tag?.label ?? null;
};

const renderChangelog = (entries) => {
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
      number: Number(beta.replace('beta.', '')),
    }))
    .sort((a, b) => b.number - a.number);

  const sections = versions.map((version, index) => {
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
    return `    <section class="release">
      <div class="release-head"><h2>1.0.0-${version.beta}</h2>${index === 0 ? '<span class="tag">latest</span>' : ''}<span class="date">${version.date}</span></div>
${groupHtml}
    </section>`;
  });

  return sections.join('\n\n');
};

const updateChangelog = async () => {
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
  const body = renderChangelog(entries);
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

const updateDownload = async () => {
  const releases = await collectReleases();
  const picked = pickRelease(releases);
  if (!picked) {
    console.warn('no published release with an APK found; keeping the old download');
    return;
  }

  const { release, primary } = picked;
  const mirrors = [];
  for (const asset of release.assets) {
    if (!mirrors.some((mirror) => mirror.url === asset.url)) {
      mirrors.push({
        name: asset.source === 'git.cafe' ? 'GitCafe' : 'GitHub',
        url: asset.url,
      });
    }
  }

  const data = {
    version: release.tag.replace(/^v/, ''),
    tag: release.tag,
    apkName: primary.name,
    apkUrl: primary.url,
    size: primary.size,
    sha256: primary.sha256,
    publishedAt: release.publishedAt,
    pageUrl: release.pages['git.cafe'] ?? release.pages.github,
    gitcafe: {
      releaseUrl: release.pages['git.cafe'] ?? null,
      apkUrl: release.assets.find((asset) => asset.source === 'git.cafe')?.url ?? null,
    },
    github: {
      releaseUrl: release.pages.github ?? null,
      apkUrl: release.assets.find((asset) => asset.source === 'github')?.url ?? null,
    },
    mirrors,
  };

  writeFileSync(join(ROOT, 'releases.json'), JSON.stringify(data, null, 2) + '\n');
  writeFileSync(
    join(ROOT, 'download/index.html'),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0;url=${escape(data.apkUrl)}">
<title>Download Sonarium ${escape(data.version)}</title>
<link rel="canonical" href="${escape(data.apkUrl)}">
<style>body{font-family:Inter,system-ui,sans-serif;background:#0b111b;color:#edf3fb;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}main{max-width:560px;padding:32px}a{color:#7de3ff}code{background:#121b29;padding:2px 6px;border-radius:4px}p{color:#9aabbe}.mirrors{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:18px 0}.mirrors a{border:1px solid #223149;border-radius:8px;padding:8px 12px;text-decoration:none}</style>
</head>
<body><main>
<h1>Download Sonarium ${escape(data.version)}</h1>
<p>Your download should start automatically. If it does not, use a direct link.</p>
<div class="mirrors">${mirrors
  .map(
    (mirror) =>
      `<a href="${escape(mirror.url)}">Download from ${escape(mirror.name)}</a>`,
  )
  .join('')}</div>
<p><small>${escape(data.apkName)} · ${Math.round(data.size / 1024 / 1024)} MB${data.sha256 ? ` · sha256 <code>${escape(data.sha256.slice(0, 16))}…</code>` : ''}</small></p>
<p><a href="${escape(data.gitcafe.releaseUrl ?? data.pageUrl)}">Release notes on GitCafe</a>${
      data.github.releaseUrl
        ? ` · <a href="${escape(data.github.releaseUrl)}">GitHub mirror</a>`
        : ''
    }</p>
</main></body></html>
`,
  );
  console.log(
    `download points at ${data.tag} (${primary.name}, ${primary.source})`,
  );
};

try {
  await updateChangelog();
} catch (error) {
  console.error(`changelog update failed: ${error.message}`);
}
try {
  await updateDownload();
} catch (error) {
  console.error(`download update failed: ${error.message}`);
}
