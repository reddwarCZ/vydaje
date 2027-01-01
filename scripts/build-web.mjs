// Sestaví webovou verzi, kterou jde na iPhonu přidat na plochu a používat offline.
// Použití: npm run build:web            (výchozí podsložka /vydaje)
//          WEB_BASE=/jina npm run build:web
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const base = process.env.WEB_BASE ?? '/vydaje';
const out = 'dist';

rmSync(out, { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', out], {
  stdio: 'inherit',
  env: { ...process.env, WEB_BASE: base },
});

copyFileSync('assets/icon.png', join(out, 'icon.png'));
writeFileSync(
  join(out, 'manifest.json'),
  JSON.stringify({
    name: 'Výdaje', short_name: 'Výdaje', lang: 'cs', display: 'standalone', orientation: 'portrait',
    id: `${base}/`, start_url: `${base}/`, scope: `${base}/`,
    background_color: '#F3F5F2', theme_color: '#F3F5F2',
    icons: [{ src: `${base}/icon.png`, sizes: '1024x1024', type: 'image/png', purpose: 'any' }],
  }),
);

const head = `
    <link rel="manifest" href="${base}/manifest.json">
    <link rel="apple-touch-icon" href="${base}/icon.png">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="Výdaje">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="theme-color" media="(prefers-color-scheme: light)" content="#F3F5F2">
    <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0F1412">
    <style>
      html { -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
      body { background: #F3F5F2; overscroll-behavior: none; }
      @media (prefers-color-scheme: dark) { body { background: #0F1412; } }
    </style>
    <script>
      if ('serviceWorker' in navigator) navigator.serviceWorker.register('${base}/sw.js', { scope: '${base}/' });
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    </script>
  </head>`;
const page = join(out, 'index.html');
const html = readFileSync(page, 'utf8')
  .replace(/<html[^>]*>/, '<html lang="cs">')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
  .replace('</head>', head);
for (const needed of ['lang="cs"', 'viewport-fit=cover', 'sw.js']) {
  if (!html.includes(needed)) throw new Error(`V index.html chybí ${needed}`);
}
writeFileSync(page, html);
writeFileSync(join(out, '404.html'), html); // obnovení jiné záložky než úvodní
writeFileSync(join(out, '.nojekyll'), ''); // jinak by GitHub Pages vynechal složku _expo

const files = readdirSync(out, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => relative(out, join(f.parentPath, f.name)).split(sep).join('/'))
  .filter((f) => !['.nojekyll', '404.html', 'metadata.json'].includes(f))
  .sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(out, f)));

writeFileSync(
  join(out, 'sw.js'),
  `const CACHE = 'vydaje-${hash.digest('hex').slice(0, 12)}';
const PAGE = '${base}/index.html';
const FILES = ${JSON.stringify(files.map((f) => `${base}/${f}`))};

// Celá aplikace se uloží do telefonu. Novější verze se použije až po zavření té staré.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('vydaje-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const wanted = e.request.mode === 'navigate' ? PAGE : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted)).then((hit) => hit || fetch(e.request)));
});
`,
);
console.log(`Hotovo: ${out}/ (${files.length} souborů, adresa ${base}/)`);
