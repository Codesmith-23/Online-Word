const CACHE_NAME = 'writeedit-cache-v1'
const ASSETS = [
  '/',
  '/index.html',
  '/src/styles/index.css',
  '/manifest.webmanifest'
  // add icons and other assets you want cached
]

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => {
      if (k !== CACHE_NAME) return caches.delete(k)
    })))
  )
  self.clients.claim()
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  // network-first for API-like requests (none in this starter)
  if (req.method !== 'GET') return

  e.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached
      return fetch(req).then(netRes => {
        // optional: cache fetched resources
        return caches.open(CACHE_NAME).then(cache => {
          cache.put(req, netRes.clone())
          return netRes
        })
      }).catch(() => {
        // offline fallback could be implemented here
        return caches.match('/')
      })
    })
  )
})
