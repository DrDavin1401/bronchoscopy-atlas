/* Offline copy of the app. Newest files are fetched when online; the saved copy is used when offline.
   Raise VERSION after changing any file. */
const VERSION = 'bronch-v47';
/* the 3D explorer's model files are big and seldom change: saved on first use and kept when the app is updated */
const MODELS = 'atlas3d-v1';
const FILES = ['./', 'index.html', 'style.css', 'published.js', 'members.js', 'data-airway.js', 'data-learn.js', 'data-patho.js', 'data-guide.js', 'data-lessons.js', 'data-ra.js', 'lessons.js','i18n.js', 'airway.js', 'render.js', 'paint.js', 'ui.js', 'auth.js', 'sim.js', 'views.js', 'perform.js', 'games.js', 'quiz.js', 'tools.js', 'realpics.js', 'tree3d.js', 'airmap.js', 'scan3d.js', 'explore3d.js', 'explore3d.css', 'design.css', 'icons.js', 'lungus.js','chestct.js', 'chest3d.js', 'scope3d.js', 'xray.js', 'patho.js', 'doctor3d.js', 'patient.js', 'live.js', 'admin.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
/* patient audio and the Khmer font are saved too, but a missing file must not stop the install */
const AUDIO = ['NotoSansKhmer.woff2', 'LibreBaskerville.woff2', 'logo.png', 'host-davin.webp', 'bg-lungs.webp', 'bg-steth.webp', 'bg-scope.webp', 'segment-map.png', 'narrowing-types.png', 'lus-blines.jpg', 'lus-seashore.jpg',
  'real-xr-normal-pa.jpg', 'real-xr-normal-lat.jpg', 'real-xr-pneumonia.jpg', 'real-xr-effusion.png', 'real-xr-mass.png', 'real-xr-copd.jpg', 'real-xr-collapse.jpg',
  'real-ct-normal-ax.jpg', 'real-ct-normal-cor.jpg', 'real-ct-pneumonia.jpg', 'real-ct-effusion.jpg', 'real-ct-mass.jpg', 'real-ct-copd.png', 'real-ct-fibrosis.png', 'real-ct-collapse.jpg', 'real-ct-ptx.png',
  'real-sc-lung-cancer.png', 'real-sc-trachea-mets.png', 'real-sc-dumon-stent.jpg', 'real-sc-tracheomalacia.jpg', 'real-sc-laryngotracheal-stenosis.jpg', 'real-sc-virtual-larynx.png', 'real-sc-doctor-scope.jpg'];
['en', 'km', 'fr'].forEach(lang => {
  for (let i = 1; i <= 10; i++) { const n = String(i).padStart(2, '0'); AUDIO.push(lang + '_s' + n + '.mp3', lang + '_p' + n + '.mp3'); }
});

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES).then(() => Promise.all(AUDIO.map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('bronch-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Safari asks for audio in pieces: answer from the saved copy with the requested piece. */
function piece(response, range) {
  return response.arrayBuffer().then(buf => {
    const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
    const start = m[1] ? Number(m[1]) : Math.max(0, buf.byteLength - Number(m[2] || 0));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
    return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  });
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const range = e.request.headers.get('range');
  if (range) {
    e.respondWith(caches.match(url.href, { ignoreSearch: true }).then(hit => hit ? piece(hit, range) : fetch(e.request)));
    return;
  }
  /* model shapes and surface pictures (their address changes when they do): the saved copy first */
  if (/\/atlas3d\/.+\.(gz|jpg|png)$/.test(url.pathname)) {
    e.respondWith(caches.open(MODELS).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => { if (res.status === 200) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.status === 200) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
