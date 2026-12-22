// オフライン閲覧（PWA）：オンライン時は最新を取得し、失敗時のみキャッシュを使う
const CACHE = "ai-news-v6";
const ASSETS = ["./index.html", "./app.js", "./art.js", "./manifest.json", "./icon.svg"];

// news.json は毎回ちがうクエリ付きで取得されるため、クエリを外した1つのキーで保存する（溜まり続けるのを防ぐ）
const keyFor = (req) => {
  const u = new URL(req.url);
  return u.pathname.endsWith("/news.json") ? u.origin + u.pathname : req;
};

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith("http")) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(keyFor(e.request), copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => (await caches.match(keyFor(e.request)))
        || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error()))
  );
});
