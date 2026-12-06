/* Cache only public same-origin pages and static assets. External runtimes and
 * build requests always use the network. No source code is executed here. */
const VERSION = 'moboui-v3';
const PAGE_CACHE = `${VERSION}-pages`;
const ASSET_CACHE = `${VERSION}-assets`;
const CORE = ['/offline.html', '/ICONAPP.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(PAGE_CACHE).then(cache => cache.addAll(CORE)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('moboui-') && ![PAGE_CACHE, ASSET_CACHE].includes(key)).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
async function storeResponse(cacheName, key, response, limit) {
  if (!response.ok || response.type === 'opaque') return;
  const cache = await caches.open(cacheName);
  await cache.put(key, response.clone());
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map(oldKey => cache.delete(oldKey)));
}
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || request.headers.has('rsc') || url.searchParams.has('_rsc')) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) event.waitUntil(storeResponse(PAGE_CACHE, url.pathname, response, 100));
        return response;
      } catch {
        return (await caches.match(url.pathname, { cacheName: PAGE_CACHE })) || (await caches.match('/offline.html', { cacheName: PAGE_CACHE })) || Response.error();
      }
    })());
    return;
  }
  if (url.pathname.startsWith('/_next/static/') || /\.(png|svg|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cached = await caches.match(request, { cacheName: ASSET_CACHE });
      if (cached) return cached;
      const response = await fetch(request);
      event.waitUntil(storeResponse(ASSET_CACHE, request, response, 300));
      return response;
    })());
  }
});
