/* Service worker طلای امیری — نصب برنامه روی اندروید (PWA).
   راهبرد: صفحه و فایل‌ها همیشه اول از شبکه خوانده می‌شوند تا مشتری
   همیشه تازه‌ترین نسخه برنامه را ببیند؛ اگر اینترنت نبود، نسخه ذخیره‌شده
   نشان داده می‌شود. قیمت زنده و اطلاعیه‌ها هرگز در کش نمی‌روند. */
const CACHE = "amiri-gold-v2";
const SHELL = ["/", "/index.html", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      // هر فایل جداگانه ذخیره می‌شود؛ اگر یکی نشد، نصب خراب نمی‌شود
      Promise.allSettled(SHELL.map((url) => c.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // قیمت زنده و اطلاعیه‌ها: همیشه شبکه، هرگز کش
  if (url.pathname.endsWith("prices.json") || url.pathname.endsWith("announcements.json")) {
    return;
  }
  // بقیه (صفحه و آیکون‌ها): اول شبکه، اگر نشد کش
  e.respondWith(
    fetch(e.request).then((resp) => {
      const copy = resp.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return resp;
    }).catch(() => caches.match(e.request))
  );
});
