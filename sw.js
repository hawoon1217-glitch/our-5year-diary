/* ============================================================
   우리의 5년 다이어리 — 푸시 알림 + 항상 새 화면 서비스 워커
   · 캐시는 하지 않아요. (앱은 항상 네트워크에서 새로 받아요)
   · 화면(HTML) 요청은 캐시를 건너뛰고 받아요 — 홈 화면 앱이 예전
     화면을 계속 보여주지 않도록.
   · push: 알림을 띄우고, 누르면 앱의 해당 화면을 열어요.
   ============================================================ */
var SW_BUILD = "6";   /* 이 파일만 고쳐도 아이폰이 새 워커를 받아요 */

self.addEventListener("install", function(e){
  self.skipWaiting();
});

self.addEventListener("activate", function(e){
  e.waitUntil((async function(){
    /* 예전 버전이 남긴 캐시(있다면)를 모두 지워요 */
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function(k){ return caches.delete(k); }));
    } catch(err){}
    try { await self.clients.claim(); } catch(err){}
  })());
});

/* 화면(문서) 요청은 HTTP 캐시도 건너뛰고 새로 받아요. */
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (!req || req.method !== "GET") return;
  if (req.mode !== "navigate" && req.destination !== "document") return;
  e.respondWith((async function(){
    try {
      return await fetch(req, { cache: "no-store" });
    } catch(err){
      try { return await fetch(req, { cache: "reload" }); } catch(err2){ return fetch(req); }
    }
  })());
});

self.addEventListener("push", function(event){
  var data = { title: "우리의 5년 다이어리", body: "새 소식이 있어요", url: "./", tag: "" };
  try {
    var p = event.data ? event.data.json() : null;
    if (p && typeof p === "object"){
      if (p.title) data.title = String(p.title).slice(0, 80);
      if (p.body) data.body = String(p.body).slice(0, 160);
      // 앱 주소 안으로만 열린다 (다른 곳으로 보내는 링크는 무시)
      if (p.url){
        var u = String(p.url).slice(0, 500);
        var scope = self.registration && self.registration.scope;
        if (!scope || u.indexOf(scope) === 0) data.url = u;
      }
      if (p.tag) data.tag = String(p.tag).slice(0, 40);
    } else if (event.data){
      var t = event.data.text();
      if (t) data.body = t.slice(0, 160);
    }
  } catch(e){}

  var opts = {
    body: data.body,
    icon: "icon-192.png",
    badge: "icon-192.png",
    lang: "ko",
    data: { url: data.url }
  };
  if (data.tag) opts.tag = data.tag;

  event.waitUntil(self.registration.showNotification(data.title, opts));
});

self.addEventListener("notificationclick", function(event){
  event.notification.close();
  var target = "./";
  try {
    target = (event.notification.data && event.notification.data.url) || "./";
  } catch(e){}
  event.waitUntil((async function(){
    var all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (var i = 0; i < all.length; i++){
      var c = all[i];
      if (c.url && c.url.indexOf(self.registration.scope) === 0){
        try { await c.focus(); } catch(e){}
        try { if (c.navigate) await c.navigate(target); } catch(e){}
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});
