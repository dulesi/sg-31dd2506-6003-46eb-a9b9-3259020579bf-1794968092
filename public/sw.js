const CACHE_NAME = 'adiosugar-v2'
const STATIC_CACHE = 'adiosugar-static-v2'

const STATIC_ASSETS = [
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon.ico',
  '/offline.html'
]

self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...')
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Caching static assets')
        return cache.addAll(STATIC_ASSETS)
      })
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...')
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME && name !== STATIC_CACHE)
            .map((name) => caches.delete(name))
        )
      })
      .then(() => self.clients.claim())
  )
})

function isStaticImageRequest(request) {
  const url = request.url
  return (
    url.includes('/icon-192.png') ||
    url.includes('/icon-512.png') ||
    url.includes('/favicon.ico') ||
    url.includes('/manifest.json') ||
    /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(url)
  )
}

self.addEventListener('fetch', (event) => {
  const { request } = event

  if (request.method !== 'GET') return

  if (
    request.url.includes('supabase.co') ||
    request.url.includes('openai.com') ||
    request.url.includes('google') ||
    request.url.startsWith('chrome-extension://')
  ) {
    return
  }

  if (isStaticImageRequest(request)) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse
        }
        return fetch(request).then((response) => {
          if (!response || response.status !== 200 || response.type === 'error') {
            return response
          }
          const responseToCache = response.clone()
          caches.open(STATIC_CACHE).then((cache) => {
            cache.put(request, responseToCache)
          })
          return response
        })
      })
    )
    return
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (!response || response.status !== 200 || response.type === 'error') {
          return response
        }
        const responseToCache = response.clone()
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache)
        })
        return response
      })
      .catch(() => {
        return caches.match(request).then((cachedResponse) => {
          if (cachedResponse) {
            console.log('[SW] Network failed, serving from cache:', request.url)
            return cachedResponse
          }
          return caches.match('/offline.html').then((fallback) => fallback || new Response('Offline'))
        })
      })
  )
})

self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag)
  if (event.tag === 'sync-quiz-data') {
    event.waitUntil(syncQuizData())
  }
})

async function syncQuizData() {
  console.log('[SW] Syncing quiz data...')
  return Promise.resolve()
}

self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received')
  const options = {
    body: event.data ? event.data.text() : 'Stay strong! 💪',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200]
  }

  event.waitUntil(
    self.registration.showNotification('AdioSugar', options)
  )
})