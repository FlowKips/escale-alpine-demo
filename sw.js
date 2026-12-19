/* Each saved guide has a complete snapshot. A failed refresh leaves the previous copy intact. */
const base = new URL(self.registration.scope);
const namespace = 'escale-demo-publique-v1:' + base.pathname + ':';
const directoryName = namespace + 'directory';
const saves = new Map();
const bundledAssets = [
  'assets/alpages.webp', 'assets/favicon.svg', 'data/bourg-map.json', 'data/routes.json', 'data/places.json', 'assets/thermostat.jpg',
  'assets/dm-sans.woff2', 'assets/newsreader-latin-standard-normal.woff2', 'assets/newsreader-latin-standard-italic.woff2'
];
const shellFiles = new Set([
  'assets/fonts.css', 'style.css', 'app.js', 'walk.js', 'walk.css', 'services.js',
  'services.css', 'extras.css', 'basemap.js', 'nearby.js', 'nearby.css', 'guest-data.js', 'traveler-tools.js',
  'traveler-tools.css', 'stay.js', 'stay.css', 'offline.js'
].map(path => new URL(path, base).pathname));

function guideFor(page) {
  const url = new URL(page);
  if (url.origin !== base.origin || ![base.pathname, base.pathname + 'index.html', base.pathname + 'bourg'].includes(url.pathname)) return null;
  if ([...url.searchParams.keys()].some(key => key !== 'g')) return null;
  const id = url.searchParams.get('g') || 'bourg';
  return /^[\w-]{1,128}$/.test(id) ? id : null;
}

function guideAPI(id) {
  return new URL('data/' + encodeURIComponent(id) + '.json', base).href;
}

async function currentSnapshot(id) {
  const index = await caches.open(directoryName);
  const marker = await index.match(guideAPI(id));
  return marker ? marker.text() : null;
}

async function getFresh(url) {
  const response = await fetch(url, { cache: 'no-store', credentials: 'same-origin', redirect: 'error' });
  if (!response.ok) throw new Error('Unable to fetch an offline resource');
  return response;
}

function linkedAssets(html) {
  const files = new Set(bundledAssets.map(path => new URL(path, base).href));
  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]+>/gi)) {
    const match = /\b(?:src|href)\s*=\s*(["'])(.*?)\1/i.exec(tag);
    if (!match) continue;
    const url = new URL(match[2], base);
    if (url.origin === base.origin && shellFiles.has(url.pathname)) files.add(url.href);
  }
  return files;
}

async function snapshot(id, pageURL) {
  const api = guideAPI(id);
  const cacheName = namespace + id + ':' + crypto.randomUUID();
  const cache = await caches.open(cacheName);
  let committed = false;
  try {
    const page = await getFresh(pageURL);
    const html = await page.clone().text();
    if (!/id=["']offline-guide["']/.test(html)) throw new Error('Unrecognised guide page');
    const files = linkedAssets(html);
    const dataResponse = await getFresh(api);
    const guide = await dataResponse.clone().json();
    if (guide.id !== id || !Array.isArray(guide.photos)) throw new Error('Wrong guide');
    for (const photo of guide.photos) {
      if (!photo || photo.startsWith('data:image/')) continue;
      const url = new URL(photo, base);
      const visitorAsset = url.pathname.startsWith(base.pathname + 'assets/');
      if (url.origin !== base.origin || !visitorAsset) {
        throw new Error('Unsupported offline photo');
      }
      files.add(url.href);
    }
    // Complete all writes before a failed attempt is rolled back.
    const writes = await Promise.allSettled([...files].map(async url => {
      const resource = await getFresh(url);
      const contentType = resource.headers.get('Content-Type') || '';
      if (/text\/html/i.test(contentType)) throw new Error('Missing resource');
      await cache.put(url, resource);
    }));
    if (writes.some(result => result.status === 'rejected')) throw new Error('Incomplete snapshot');
    await cache.put(base.href, page);
    await cache.put(api, dataResponse);
    const previous = await currentSnapshot(id);
    const index = await caches.open(directoryName);
    await index.put(api, new Response(cacheName));
    committed = true;
    if (previous && previous !== cacheName) await caches.delete(previous).catch(() => {});
  } finally {
    if (!committed) await caches.delete(cacheName);
  }
}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('message', event => {
  const port = event.ports[0];
  const id = event.source?.url && guideFor(event.source.url);
  if (!port) return;
  if (!id || !['save-guide', 'guide-status'].includes(event.data?.type)) {
    port.postMessage({ ok: false });
    return;
  }
  event.waitUntil((async () => {
    try {
      if (event.data.type === 'guide-status') {
        const name = await currentSnapshot(id);
        port.postMessage({ ok: true, saved: !!name && await caches.has(name) });
        return;
      }
      if (!saves.has(id)) {
        saves.set(id, snapshot(id, event.source.url).finally(() => saves.delete(id)));
      }
      await saves.get(id);
      port.postMessage({ ok: true });
    } catch { port.postMessage({ ok: false }); }
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== base.origin) return;
  const navigating = request.mode === 'navigate';
  if (navigating && !guideFor(request.url)) return;
  event.respondWith((async () => {
    try { return await fetch(request); }
    catch (networkError) {
      const client = !navigating && event.clientId && await self.clients.get(event.clientId);
      const page = navigating ? request.url : client?.url;
      const id = page && guideFor(page);
      const name = id && await currentSnapshot(id);
      if (name) {
        const cached = await caches.match(navigating ? base.href : request, { cacheName: name });
        if (cached) return cached;
      }
      throw networkError;
    }
  })());
});
