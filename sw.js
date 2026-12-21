// =====================================================================
// Service Worker اختصاصی وب‌اپ جیب‌یار برای اجرای کامل آفلاین
// این فایل را دقیقاً کنار index.html روی گیت‌هاب آپلود کنید
// =====================================================================

const CACHE_NAME = 'jibyar-offline-v1';
const CORE_ASSETS = ['./', './index.html'];

// هنگام نصب: فایل اصلی اپ در کش ذخیره می‌شود
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// هنگام فعال‌سازی: کش‌های قدیمی پاک می‌شوند
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// استراتژی Network-First با پشتیبان کش:
// وقتی اینترنت هست، جدیدترین نسخه را می‌گیرد و کش را آپدیت می‌کند؛
// وقتی اینترنت قطع است (حتی حالت هواپیما)، مستقیم از کش باز می‌شود.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then(cached => cached || caches.match('./index.html'))
      )
  );
});