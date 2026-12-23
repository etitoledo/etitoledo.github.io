// מבטל את עצמו: פעם נשמר כאן עותק של העמוד, וזה גרם לגרסה ישנה להיתקע בטלפון.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rishum-')).map(k => caches.delete(k)))).then(() => self.registration.unregister()));
});
