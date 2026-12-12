/* ============================================================
   우리의 5년 다이어리 — 푸시 알림 서비스 워커
   · 캐시는 하지 않아요. (앱은 항상 네트워크에서 새로 받아요)
   · push: 알림을 띄우고, 누르면 앱의 해당 화면을 열어요.
   ============================================================ */
self.addEventListener("install", function(e){
  self.skipWaiting();
});
self.addEventListener("activate", function(e){
  e.waitUntil(self.clients.claim());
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
