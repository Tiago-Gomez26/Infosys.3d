const CACHE_NAME = 'infosys-shell-v1';
const APP_SHELL = [
  './',
  './index.html',
  './productos.html',
  './formularios.html',
  './configuracion.html',
  './login.html',
  './administracion.html',
  './manifest.webmanifest',
  './assets/logo.infosys.png',
  './css/bienvenida.css',
  './css/productos.css',
  './css/formularios.css',
  './css/configuracion.css',
  './css/login.css',
  './css/administracion.css',
  './js/logo-lightbox.js',
  './js/preferencias.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Dejar pasar peticiones de otros orígenes (APIs / Supabase / fuentes)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Para navegaciones HTML: red primero con fallback a caché
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Para recursos estáticos propios: caché primero, actualizando en segundo plano
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});