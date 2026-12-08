self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
function safeUrl(input) {
  try { const url = new URL(input || '/beautybook/?screen=master-attendance', self.location.origin); return url.origin === self.location.origin ? url.pathname + url.search : '/beautybook/?screen=master-attendance'; } catch { return '/beautybook/?screen=master-attendance'; }
}
self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data?.json() || {}; } catch { /* Always display a visible notification. */ }
  event.waitUntil(self.registration.showNotification(payload.title || 'BeautyBook', {
    body: payload.body || 'Отметьте, пришёл ли клиент.',
    tag: payload.tag || 'beautybook-attendance',
    icon: '/beautybook/push-icon.svg', data: { url: safeUrl(payload.url) },
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = safeUrl(event.notification.data?.url);
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find((client) => new URL(client.url).origin === self.location.origin);
    if (existing) { existing.postMessage({ type: 'OPEN_PUSH', url }); await existing.focus(); }
    else await self.clients.openWindow(url);
  })());
});
