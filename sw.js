self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function(e){
  var d={};
  try{ d = e.data ? e.data.json() : {}; }catch(err){}
  var title = d.title || 'رسالة جديدة';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'favicon-32.png',
    tag: 'wavo-' + (d.tag || Date.now()),
    dir: 'rtl',
    lang: 'ar',
    data: { url: d.url || './index.html' }
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(function(cs){
    for (var i=0;i<cs.length;i++){ if (cs[i].url.indexOf('/wavo/')>=0){ cs[i].focus(); return; } }
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || './index.html');
  }));
});

/* offline shell: network-first for pages, cache-first with background refresh for assets */
var CACHE='wavo-shell-v11';
self.addEventListener('fetch', function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u;try{u=new URL(req.url)}catch(x){return}
  if(u.origin!==location.origin)return;
  if(u.pathname.indexOf('/wavo/')<0)return;
  var isDoc=(req.mode==='navigate')||/\.html?$/.test(u.pathname);
  e.respondWith(caches.open(CACHE).then(function(c){
    if(isDoc){
      /* always ask the network for HTML, bypassing the HTTP cache, so a new build lands immediately */
      var fresh=new Request(req.url,{cache:'no-store',credentials:'same-origin',mode:'navigate'});
      return fetch(fresh).then(function(r){try{c.put(req,r.clone())}catch(x){}return r}).catch(function(){
        return c.match(req,{ignoreSearch:true}).then(function(h){return h||c.match('./index.html')});
      });
    }
    return c.match(req).then(function(hit){
      var net=fetch(req).then(function(r){try{c.put(req,r.clone())}catch(x){}return r}).catch(function(){return hit});
      return hit||net;
    });
  }));
});
