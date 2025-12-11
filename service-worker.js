/**
 * TVET Learning Resource Authoring System
 * Service Worker for Offline Support
 * 
 * Caches application assets for offline use.
 * 
 * @version 1.0.0
 */

const CACHE_NAME = 'tvet-authoring-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/css/variables.css',
  '/css/reset.css',
  '/css/layout.css',
  '/css/components.css',
  '/js/app.js',
  '/js/db.js',
  '/js/state.js',
  '/js/document-tree.js',
  '/js/editor.js',
  '/js/project-manager.js',
  '/js/export-docx.js',
  '/js/ai-assistant.js',
  '/js/reference-manager.js',
  '/js/image-manager.js',
  '/data/prompt-library.json',
  '/data/tesda-formatting.json',
  '/manifest.json'
];

// External CDN resources to cache
const CDN_RESOURCES = [
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
];

// ============================================================================
// INSTALL EVENT
// ============================================================================

self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching app shell...');
        
        // Cache local assets
        const localCaching = cache.addAll(ASSETS_TO_CACHE).catch(err => {
          console.warn('[Service Worker] Some local assets failed to cache:', err);
        });
        
        // Cache CDN resources
        const cdnCaching = Promise.all(
          CDN_RESOURCES.map(url => 
            fetch(url)
              .then(response => {
                if (response.ok) {
                  return cache.put(url, response);
                }
              })
              .catch(err => {
                console.warn('[Service Worker] CDN resource failed to cache:', url, err);
              })
          )
        );
        
        return Promise.all([localCaching, cdnCaching]);
      })
      .then(() => {
        console.log('[Service Worker] Installation complete');
        return self.skipWaiting();
      })
  );
});

// ============================================================================
// ACTIVATE EVENT
// ============================================================================

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('[Service Worker] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Activation complete');
        return self.clients.claim();
      })
  );
});

// ============================================================================
// FETCH EVENT
// ============================================================================

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip cross-origin requests except for CDN resources
  if (url.origin !== location.origin && !CDN_RESOURCES.includes(request.url)) {
    return;
  }
  
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        // Return cached response if available
        if (cachedResponse) {
          // Fetch fresh version in background for next time
          fetchAndCache(request);
          return cachedResponse;
        }
        
        // Otherwise fetch from network
        return fetchAndCache(request);
      })
      .catch(() => {
        // Return offline fallback for navigation requests
        if (request.mode === 'navigate') {
          return caches.match('/index.html');
        }
        
        // Return a simple offline response for other requests
        return new Response('Offline', { 
          status: 503, 
          statusText: 'Service Unavailable' 
        });
      })
  );
});

/**
 * Fetch resource and update cache
 * @param {Request} request
 * @returns {Promise<Response>}
 */
async function fetchAndCache(request) {
  try {
    const response = await fetch(request);
    
    // Only cache successful responses
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    // If fetch fails, try to return cached version
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    throw error;
  }
}

// ============================================================================
// MESSAGE EVENT
// ============================================================================

self.addEventListener('message', (event) => {
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
  
  if (event.data.action === 'clearCache') {
    caches.delete(CACHE_NAME).then(() => {
      console.log('[Service Worker] Cache cleared');
    });
  }
});

// ============================================================================
// SYNC EVENT (Background Sync)
// ============================================================================

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-projects') {
    console.log('[Service Worker] Background sync triggered');
    // Background sync would be handled here if we had a server
  }
});

console.log('[Service Worker] Script loaded');
