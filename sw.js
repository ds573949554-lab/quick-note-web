const CACHE_NAME = 'quick-note-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/_next/static/css/9396a1a6d7999025.css',
  '/_next/static/chunks/1dd3208c-32fde015b426f859.js',
  '/_next/static/chunks/528-33ca587465a32441.js',
  '/_next/static/chunks/main-app-8a0b797b954fbca0.js',
  '/_next/static/chunks/app/page-2411cb42281c3f14.js',
  '/_next/static/chunks/framework-3dceb7350aaf8a44.js',
  '/_next/static/chunks/main-6ade3f7a3f209b96.js',
  '/_next/static/chunks/polyfills-42372ed130431b0a.js'
];

// 安裝時快取核心資源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

// 攔截請求並從快取提供
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // 如果在快取中找到，直接返回
        if (response) {
          return response;
        }
        // 否則從網絡獲取
        return fetch(event.request);
      })
  );
});

// 啟動時清理舊快取
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
