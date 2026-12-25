/* 태고의 전사 키우기 — 최소 오프라인 서비스 워커 */
const CACHE = 'tago-warrior-v161700';
const CORE = ['./', './index.html', './manifest.json', './app-icon-192.png', './app-icon-512.png', './bgm.mp3', './xmas_live.css?v=161601', './xmas_live.js?v=161601', './art/artdata.js', './art/atlas_runes.webp', './art/santa_dragon_a.webp', './art/santa_dragon_b.webp', './art/santa_dragon_atlas.webp', './art/santa_sleigh.webp'];

/* v16.14.4 : 내비게이션 캐시는 게임 첫 화면(스코프 루트 ./ · /<scope>/ 또는 index.html) 이동만 갱신·폴백한다.
   privacy.html · 외부 주소 · 그 밖의 하위 경로 응답은 ./index.html 캐시를 덮어쓰지 않는다. */
function isGameNavUrl(url) {
  let base = '/';
  try { base = String((self.location && self.location.pathname) || '/').replace(/[^/]*$/, ''); } catch (e) { base = '/'; }
  if (base.charAt(base.length - 1) !== '/') base += '/';
  const p = (url && url.pathname) || '/';
  if (p === base || p === base + 'index.html') return true;
  if (base.length > 1 && p === base.slice(0, -1)) return true;   /* 끝 슬래시 없는 스코프 루트 */
  return false;
}
self.isGameNavUrl = isGameNavUrl;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(CORE))
      .then(() => self.skipWaiting())
      .catch(() => {
        /* v16.14.2 : 설치 실패 시 이번에 부분 저장된 새 캐시만 치우고, 기존 캐시·기존 서비스워커는 그대로 둔다
           (waitUntil 이 거부되면 설치가 실패로 끝나 옛 버전이 계속 동작한다) */
        return caches.delete(CACHE).catch(() => {}).then(() => { throw new Error('sw install failed'); });
      })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.has(CACHE)
      .then((has) => (has ? caches.open(CACHE).then((c) => c.match('./index.html')) : null))
      .then((idx) => {
        /* v16.14.2 : 새 캐시에 게임 페이지(./index.html)가 정상 저장된 경우에만 옛 캐시를 정리한다 */
        if (!idx) return [];
        return caches.keys();
      })
      .then((keys) => Promise.all((keys || []).filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .catch(() => {})
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    /* 게임 첫 화면 이동만 캐시 갱신·오프라인 폴백 대상. privacy.html·서브 경로는 브라우저 기본 네트워크 처리. */
    if (!isGameNavUrl(url)) return;
    e.respondWith(
      fetch(req).then((res) => {
        /* v16.14.2 : 페이지 이동 응답은 게임 페이지의 정상 응답(같은 출처 · 200 OK)만 ./index.html 로 저장한다 */
        if (res && res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => hit))
  );
});
