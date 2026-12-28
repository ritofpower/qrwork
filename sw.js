/* ทำให้แอปเปิดเร็ว: ใช้ไฟล์ใหม่ก่อนเสมอ ถ้าเน็ตช้าเกิน 2.5 วินาทีจึงใช้ไฟล์ที่เก็บไว้ */
const V = 'clk-v1';
const CDN = /^https:\/\/(www\.gstatic\.com\/firebasejs|fonts\.gstatic\.com|fonts\.googleapis\.com)\//;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'icon-192.png'])).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('clk-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(V);
      const net = fetch(r).then(x => { if (x.ok) c.put('./', x.clone()); return x; });
      net.catch(() => {});
      const old = await c.match('./');
      if (!old) return net;
      const slow = new Promise(ok => setTimeout(() => ok(old), 2500));
      return Promise.race([net.then(x => x.ok ? x : old, () => old), slow]);
    })());
  } else if (CDN.test(r.url)) {
    e.respondWith((async () => {
      const c = await caches.open(V), hit = await c.match(r);
      if (hit) return hit;
      const x = await fetch(r);
      if (x.ok || x.type === 'opaque') c.put(r, x.clone());
      return x;
    })());
  }
});
