// sw.js — Service Worker for Mint Reminder
// Handles scheduled push notifications even when the app is in the background

const CACHE_NAME = 'mint-reminder-v1';
const ASSETS = ['/', '/index.html', '/manifest.json'];

// In-memory map of scheduled timers { id -> timeoutId }
const scheduledTimers = new Map();

// ── Install & Cache ──────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// ── Activate ────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ── Fetch (serve from cache, fallback to network) ──
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(res => {
      if (res.ok && event.request.url.startsWith(self.location.origin)) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
      }
      return res;
    }))
  );
});

// ── Message handler — schedule/cancel from main page ──
self.addEventListener('message', event => {
  const msg = event.data;
  if (!msg || !msg.type) return;

  if (msg.type === 'SCHEDULE_NOTIF') {
    const { id, title, body, delay, tag } = msg;

    // Cancel existing timer for this id if any
    if (scheduledTimers.has(id)) {
      clearTimeout(scheduledTimers.get(id));
    }

    if (delay <= 0) return;

    const timerId = setTimeout(() => {
      self.registration.showNotification(title, {
        body,
        tag,
        icon: '/icon-192.png',
        badge: '/icon-72.png',
        vibrate: [200, 100, 200],
        requireInteraction: tag.includes('-5') || tag.includes('-15'), // stay on screen for urgent ones
        data: { url: '/' },
        actions: [
          { action: 'open', title: 'Open app' },
          { action: 'dismiss', title: 'Dismiss' }
        ]
      });
      scheduledTimers.delete(id);
    }, delay);

    scheduledTimers.set(id, timerId);
  }

  if (msg.type === 'CANCEL_NOTIF') {
    // Cancel all timers for a reminder id prefix
    for (const [key, timerId] of scheduledTimers.entries()) {
      if (key.startsWith(msg.id)) {
        clearTimeout(timerId);
        scheduledTimers.delete(key);
      }
    }
  }
});

// ── Notification click ──────────────────────
self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      for (const client of clients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow('/');
    })
  );
});
