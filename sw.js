const CACHE_NAME = 'boxing-reflex-v1';
const urlsToCache = [
  './',
  './index.html',
  './reset.css',
  './main.css',
  './script.js',
  './images/apple-touch-icon.png',
  './images/favicon-32x32.png',
  './images/favicon-16x16.png',
  './images/site.webmanifest',
   './sounds/gong.mp3',
];

self.addEventListener('install', (event) => {
  console.log('[Service Worker] Установка...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Кэширование файлов...');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('[Service Worker] Ошибка при кэшировании:', error);
      })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET' && !event.request.url.startsWith('http://localhost')) {
    event.respondWith(
      caches.match(event.request)
        .then((response) => {
          if (response) {
            console.log('[Service Worker] Возвращаем кэшированный ответ для:', event.request.url);
            return response;
          }

          // Иначе делаем сетевой запрос
          console.log('[Service Worker] Делаем сетевой запрос для:', event.request.url);
          return fetch(event.request)
            .then((networkResponse) => {
              if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                return networkResponse;
              }
              const responseToCache = networkResponse.clone();

              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(event.request, responseToCache);
                });

              return networkResponse;
            })
            .catch((err) => {
              console.error('[Service Worker] Ошибка сети при fetch:', err);
            });
        })
    );
  } else {
    // Для других запросов (POST, API и т.д.) просто делаем сетевой запрос
    event.respondWith(fetch(event.request));
  }
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Активация...');
  event.waitUntil(
    // Удаление старых кэшей
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Удаляем старый кэш:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});