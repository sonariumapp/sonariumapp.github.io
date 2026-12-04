import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const APP = 'sonariumapp/sonarium';
const CHANGELOG_JSON = `https://raw.githubusercontent.com/${APP}/master/packages/player/sonarium-changelog.json`;
const RELEASES_API = `https://api.github.com/repos/${APP}/releases?per_page=20`;
const TOKEN = process.env.GITHUB_TOKEN;

const summaries = {
  'beta.8': 'Themes and plugins work again, local music survives restarts, and the phone library becomes a real library.',
  'beta.7': 'A hotfix for the input, search, theme and playback regressions.',
};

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

const fetchJson = async (url) => {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'sonarium-site',
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(`${url}: HTTP ${response.status}`);
  }
  return response.json();
};

const betaOf = (entry) => {
  const tag = (entry.tags ?? []).find((tag) =>
    /^beta\.\d+$/.test(tag.label ?? ''),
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
    const summary = summaries[version.beta];
    return `    <section class="release">
      <div class="release-head"><h2>1.0.0-${version.beta}</h2>${index === 0 ? '<span class="tag">latest</span>' : ''}<span class="date">${version.date}</span></div>
${summary ? `      <p class="summary">${escape(summary)}</p>\n` : ''}${groupHtml}
    </section>`;
  });

  return sections.join('\n\n');
};

const updateChangelog = async () => {
  const entries = await fetchJson(CHANGELOG_JSON);
  const page = join(ROOT, 'changelog/index.html');
  const source = readFileSync(page, 'utf8');
  const start = '<!-- AUTO-CHANGELOG:START -->';
  const end = '<!-- AUTO-CHANGELOG:END -->';
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end);
  if (startIndex === -1 || endIndex === -1) {
    throw new Error('changelog page is missing AUTO-CHANGELOG markers');
  }
  const body = renderChangelog(entries);
  const next = `${source.slice(0, startIndex + start.length)}\n${body}\n${source.slice(endIndex)}`;
  if (next !== source) {
    writeFileSync(page, next);
    console.log(`changelog updated (${entries.length} entries)`);
  } else {
    console.log('changelog unchanged');
  }
};

const pickRelease = (releases) => {
  const candidates = releases
    .filter((release) => !release.draft)
    .map((release) => {
      const apk = (release.assets ?? []).find((asset) =>
        /\.apk$/i.test(asset.name ?? ''),
      );
      return apk ? { release, apk } : null;
    })
    .filter(Boolean);
  return candidates[0] ?? null;
};

const updateDownload = async () => {
  const releases = await fetchJson(RELEASES_API);
  const picked = pickRelease(releases);
  if (!picked) {
    console.warn('no published release with an APK found; keeping the old download');
    return;
  }
  const { release, apk } = picked;
  const digest = (apk.digest ?? '').replace(/^sha256:/, '');
  const data = {
    version: release.tag_name?.replace(/^v/, '') ?? release.name,
    tag: release.tag_name,
    apkName: apk.name,
    apkUrl: apk.browser_download_url,
    size: apk.size,
    sha256: digest || null,
    publishedAt: release.published_at,
    pageUrl: release.html_url,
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
<style>body{font-family:Inter,system-ui,sans-serif;background:#0b111b;color:#edf3fb;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}main{max-width:520px;padding:32px}a{color:#7de3ff}code{background:#121b29;padding:2px 6px;border-radius:4px}p{color:#9aabbe}</style>
</head>
<body><main>
<h1>Download Sonarium ${escape(data.version)}</h1>
<p>Your download should start automatically. If it does not, use the direct link.</p>
<p><a href="${escape(data.apkUrl)}">Download the APK</a></p>
<p><small>${escape(data.apkName)} · ${Math.round(data.size / 1024 / 1024)} MB${data.sha256 ? ` · sha256 <code>${escape(data.sha256.slice(0, 16))}…</code>` : ''}</small></p>
<p><a href="${escape(data.pageUrl)}">Release notes</a></p>
</main></body></html>
`,
  );
  console.log(`download points at ${data.tag} (${data.apkName})`);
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
