// 홈 화면에 추가한 앱이 인터넷이 약할 때도 열리게 해주는 도우미
// 앱 파일을 바꾸면 아래 버전 숫자를 하나 올려주세요 (예: v1 → v2)
const CACHE = 'geuttae-mal-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

// 인터넷 먼저 시도하고, 안 되면 저장해 둔 파일을 보여줘요 (글씨체 파일도 저장해서 오프라인에서도 손글씨가 보여요)
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const keep = url.origin === location.origin || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (keep && (res.ok || res.type === 'opaque')) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
