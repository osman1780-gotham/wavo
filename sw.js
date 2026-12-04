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
