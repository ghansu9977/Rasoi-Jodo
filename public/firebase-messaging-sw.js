// Firebase Cloud Messaging Service Worker for Rasoi Jodo
// Uses standard Web Push event listener so it works even without hardcoded Firebase config in public/
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { notification: { title: 'Rasoi Jodo', body: event.data?.text() || 'New order update' } };
  }

  const notif = payload.notification || payload.data || {};
  const title = notif.title || 'Rasoi Jodo';
  const body = notif.body || 'New update from Choithram Mandi';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/rasoi-jodo-logo.jpg',
      badge: '/rasoi-jodo-logo.jpg',
      data: payload.data || {},
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
