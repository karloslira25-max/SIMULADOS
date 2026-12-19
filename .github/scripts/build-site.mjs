import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, '_hosting');
const SKIP_TOP = new Set([
  '.git',
  '.github',
  '_hosting',
  '.firebase',
  '.gitignore',
  '.firebaserc',
  'firebase.json',
  'node_modules'
]);

function copyRecursive(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (srcDir === ROOT && SKIP_TOP.has(entry.name)) continue;
    if (entry.name.startsWith('.git')) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function collectHtmlFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(full, baseDir));
    } else if (entry.isFile() && /\.html?$/i.test(entry.name)) {
      const rel = path.relative(baseDir, full).split(path.sep).join('/');
      if (rel.toLowerCase() === 'index.html') continue;
      const content = fs.readFileSync(full, 'utf8').slice(0, 32768);
      const match = content.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const rawTitle = match ? match[1].replace(/\s+/g, ' ').trim() : entry.name;
      const stat = fs.statSync(full);
      results.push({
        rel,
        name: entry.name,
        title: rawTitle || entry.name,
        sizeKb: Math.max(1, Math.round(stat.size / 1024))
      });
    }
  }
  return results.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
copyRecursive(ROOT, OUT_DIR);
const COAMPLI_SCRIPT_TAG = '<script src="https://conhecimentos-ampliados-aprimoracao.cloud.run/coampli-bridge.js" defer></script>';

function injectCoampliBridge(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      injectCoampliBridge(full);
    } else if (entry.isFile() && /\.html?$/i.test(entry.name) && entry.name.toLowerCase() !== 'index.html') {
      let html = fs.readFileSync(full, 'utf8');
      if (html.includes('/coampli-bridge.js')) continue;
      if (/<\/body>/i.test(html)) {
        html = html.replace(/<\/body>/i, `  ${COAMPLI_SCRIPT_TAG}\n</body>`);
      } else {
        html += `\n${COAMPLI_SCRIPT_TAG}\n`;
      }
      fs.writeFileSync(full, html, 'utf8');
    }
  }
}

injectCoampliBridge(OUT_DIR);const COAMPLI_SCRIPT_TAG = '<script src="https://conhecimentos-ampliados-aprimoracao.cloud.run/coampli-bridge.js" defer></script>';

function injectCoampliBridge(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      injectCoampliBridge(full);
    } else if (entry.isFile() && /\.html?$/i.test(entry.name) && entry.name.toLowerCase() !== 'index.html') {
      let html = fs.readFileSync(full, 'utf8');
      if (html.includes('/coampli-bridge.js')) continue;
      if (/<\/body>/i.test(html)) {
        html = html.replace(/<\/body>/i, `  ${COAMPLI_SCRIPT_TAG}\n</body>`);
      } else {
        html += `\n${COAMPLI_SCRIPT_TAG}\n`;
      }
      fs.writeFileSync(full, html, 'utf8');
    }
  }
}

injectCoampliBridge(OUT_DIR);

if (!fs.existsSync(path.join(OUT_DIR, 'index.html'))) {
  const pages = collectHtmlFiles(OUT_DIR);
  const cards = pages
    .map(
      (p) => `
      <a class="card" href="./${encodeURI(p.rel)}">
        <div class="card-top">
          <span class="badge">HTML • ${p.sizeKb} KB</span>
          <span class="arrow">Abrir →</span>
        </div>
        <h2>${escapeHtml(p.title)}</h2>
        <p class="file-path">${escapeHtml(p.rel)}</p>
      </a>`
    )
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Simulados — Portal Firebase Hosting</title>
  <style>
    :root { color-scheme: dark; --bg: #090d16; --surface: #111827; --border: #1e293b; --text: #f8fafc; --muted: #94a3b8; --accent: #38bdf8; }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); min-height: 100vh; padding: 32px 16px; }
    .wrap { max-width: 960px; margin: 0 auto; }
    header { margin-bottom: 28px; border-bottom: 1px solid var(--border); padding-bottom: 20px; }
    .kicker { color: var(--accent); font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px; }
    h1 { font-size: clamp(1.5rem, 3vw, 2rem); margin-bottom: 8px; }
    .sub { color: var(--muted); font-size: 0.95rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .card { display: flex; flex-direction: column; gap: 10px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; text-decoration: none; color: inherit; transition: transform 0.15s ease, border-color 0.15s ease; }
    .card:hover { transform: translateY(-2px); border-color: var(--accent); }
    .card-top { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
    .badge { background: rgba(56, 189, 248, 0.12); color: var(--accent); padding: 4px 8px; border-radius: 999px; font-weight: 600; }
    .arrow { color: var(--accent); font-weight: 600; }
    h2 { font-size: 1.05rem; line-height: 1.4; }
    .file-path { color: var(--muted); font-size: 0.8rem; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-all; margin-top: auto; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="kicker">karloslira25-max / SIMULADOS</div>
      <h1>Simulados Interativos</h1>
      <p class="sub">${pages.length} arquivo(s) HTML publicados automaticamente no Firebase Hosting.</p>
    </header>
    <main class="grid">
      ${cards || '<p class="sub">Nenhum arquivo HTML encontrado.</p>'}
    </main>
  </div>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html, 'utf8');
}
console.log('Built _hosting directory successfully.');
