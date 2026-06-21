// --- Новая версия Service Worker ---
const CACHE_NAME = 'boxing-reflex-v2'; // ← Меняем версию!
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
  console.log('[Service Worker] Установка новой версии...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Кэширование файлов...');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        // Принудительно активируем новый Service Worker
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[Service Worker] Ошибка при кэшировании:', error);
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Активация новой версии...');
  event.waitUntil(
    Promise.all([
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
      }),
      // Принудительно захватываем контроль над страницей
      self.clients.claim()
    ])
  );
});

// Добавляем обработчик для обновления
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  // Пропускаем запросы к localhost (для разработки)
  if (event.request.url.includes('localhost') || event.request.url.includes('127.0.0.1')) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Если есть в кэше - возвращаем
        if (response) {
          // Для JS и CSS файлов проверяем обновления
          if (event.request.url.endsWith('.js') || event.request.url.endsWith('.css')) {
            // Пытаемся обновить в фоне
            fetch(event.request)
              .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                  caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, networkResponse);
                  });
                }
              })
              .catch(() => {});
          }
          return response;
        }

        // Если нет в кэше - делаем сетевой запрос
        return fetch(event.request)
          .then((networkResponse) => {
            if (!networkResponse || networkResponse.status !== 200) {
              return networkResponse;
            }
            // Кэшируем новый ответ
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });
            return networkResponse;
          })
          .catch((error) => {
            console.error('[Service Worker] Ошибка сети:', error);
            // Возвращаем страницу-заглушку если есть
            if (event.request.mode === 'navigate') {
              return caches.match('./index.html');
            }
          });
      })
  );
});