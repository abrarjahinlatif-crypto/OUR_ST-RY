self.addEventListener('push', (event) => {
  const { title, body } = event.data ? event.data.json() : { title: 'Our story', body: '' };
  event.waitUntil(self.registration.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png' }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('/'));
});
