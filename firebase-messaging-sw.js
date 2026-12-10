/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/11.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.4.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyCM6Kq5o5-PX75R0Eo5jCZU21YtvDhxlmo',
  authDomain: 'nop-newsroom.firebaseapp.com',
  projectId: 'nop-newsroom',
  storageBucket: 'nop-newsroom.firebasestorage.app',
  messagingSenderId: '1067153092460',
  appId: '1:1067153092460:web:40ca47e95e101c6d390d49'
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = (payload.notification && payload.notification.title) || 'Nepal Online Patrika';
  const options = {
    body: (payload.notification && payload.notification.body) || 'Breaking news update',
    icon: '/assets/nop-favicon.png',
    badge: '/assets/nop-favicon.png',
    data: { url: (payload.data && payload.data.url) || '/' }
  };
  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(targetUrl) && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
