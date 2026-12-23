/* Lắng Nghe · mở được cả khi mất mạng. Luôn ưu tiên bản mới trên mạng, chỉ dùng bản lưu khi không tải được.
   Đổi số ở KHO mỗi khi xoá hoặc đổi tên file để dọn bản lưu cũ. */
var KHO = 'lang-nghe-25';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('lang-nghe-') === 0 && x !== KHO; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // không đụng tới Google Sheet
  var moi = e.request.mode === 'navigate' ? fetch(u.href, { cache: 'no-cache', redirect: 'follow' }).then(function (r) { return r.redirected ? fetch(e.request) : r; }) : fetch(e.request.url, { cache: 'no-cache' });
  e.respondWith(moi.then(function (r) {
    if (r.ok) { var c = r.clone(); caches.open(KHO).then(function (k) { k.put(e.request, c); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || Response.error(); }); }));
});
