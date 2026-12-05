try{IC.edit='<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>'}catch(e){}
/* Wavo web 2.0 - chats list + direct chat */
var MSG={map:{},reply:null,loading:false,oldest:0};

/* ---------- list ---------- */
$('nav').onclick=function(e){
 var b=e.target.closest('button[data-tab]');if(!b)return;
 setTab(b.getAttribute('data-tab'));
};
function setTab(t){
 W.tab=t;
 [].forEach.call($('nav').querySelectorAll('button'),function(b){b.classList.toggle('on',b.getAttribute('data-tab')===t)});
 renderList();
 if(t==='groups')loadGroups();
 if(t==='updates')loadUpdates();
}
function loadThreads(){
 GA.rpc('c_threads').then(function(rows){
  W.threads=rows||[];
  var tot=0;W.threads.forEach(function(t){tot+=Number(t.unread||0)});
  document.title=(tot?'('+tot+') ':'')+'Wavo';
  if(W.tab==='chats')renderList();
  else paintBadges();
 }).catch(function(){});
}
function loadGroups(){
 GA.rpc('c_gthreads').then(function(rows){W.groups=rows||[];if(W.tab==='groups')renderList();else paintBadges()}).catch(function(){});
}
function paintBadges(){
 var cu=0,gu=0;
 W.threads.forEach(function(t){cu+=Number(t.unread||0)});
 W.groups.forEach(function(g){gu+=Number(g.unread||0)});
 [].forEach.call($('nav').querySelectorAll('button'),function(b){
  var t=b.getAttribute('data-tab'),n=t==='chats'?cu:(t==='groups'?gu:0),old=b.querySelector('.nb');
  if(old)old.remove();
  if(n){var s=document.createElement('span');s.className='nb';s.textContent=n>99?'99+':n;b.appendChild(s)}
 });
}
/* ---------- pins / mutes (device-local) ---------- */
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}}
function lsSet(k,a){try{localStorage.setItem(k,JSON.stringify(a))}catch(e){}}
function pinsGet(){return lsGet('wavo_pins')}
function mutesGet(){return lsGet('wavo_mutes')}
function pinSet(k,on){var a=pinsGet(),i=a.indexOf(k);if(on&&i<0)a.push(k);if(!on&&i>=0)a.splice(i,1);lsSet('wavo_pins',a);renderList()}
function muteSet(k,on){var a=mutesGet(),i=a.indexOf(k);if(on&&i<0)a.push(k);if(!on&&i>=0)a.splice(i,1);lsSet('wavo_mutes',a);renderList()}
function sortPinned(rows,keyf){
 var pins=pinsGet();
 return rows.slice().sort(function(a,b){
  var pa=pins.indexOf(keyf(a))>=0?0:1,pb=pins.indexOf(keyf(b))>=0?0:1;
  if(pa!==pb)return pa-pb;
  return 0;
 });
}
function rowIcons(k){
 var h='';
 if(pinsGet().indexOf(k)>=0)h+='<span class="ric">'+ic('pin')+'</span>';
 if(mutesGet().indexOf(k)>=0)h+='<span class="ric">'+ic('bell')+'</span>';
 return h;
}
/* ---------- archive (device-local) ---------- */
function archGet(){return lsGet('wavo_arch')}
function archSet(k,on){var a=archGet(),i=a.indexOf(k);if(on&&i<0)a.push(k);if(!on&&i>=0)a.splice(i,1);lsSet('wavo_arch',a);renderList()}
function openArchive(){
 var a=archGet();
 var h='<div class="sh">';
 var rows=W.threads.filter(function(t){return a.indexOf('d:'+t.peer_id)>=0});
 var grs=W.groups.filter(function(g){return a.indexOf('g:'+g.gid)>=0});
 if(!rows.length&&!grs.length)h+='<div class="hd2">مفيش محادثات مؤرشفة</div>';
 rows.forEach(function(t){h+='<div class="it" data-un="d:'+esc(t.peer_id)+'">'+ic('in')+'<span>'+esc(t.peer_name)+'</span></div>'});
 grs.forEach(function(g){h+='<div class="it" data-un="g:'+esc(g.gid)+'">'+ic('in')+'<span>'+esc(g.name)+'</span></div>'});
 h+='</div>';
 overlay('المؤرشفة',h);
 [].forEach.call($('ovBody').querySelectorAll('[data-un]'),function(el){
  el.onclick=function(){archSet(el.getAttribute('data-un'),false);toast('رجعت للقائمة');openArchive()};
 });
}
function rowMenu(k,nm){
 var pinned=pinsGet().indexOf(k)>=0,muted=mutesGet().indexOf(k)>=0,archived=archGet().indexOf(k)>=0;
 var h='<div class="hd">'+esc(nm)+'</div>'
  +'<div class="it" data-ic="pin" data-k="pin">'+ic('pin')+'<span>'+(pinned?'شيل من المثبتة':'تثبيت في الأعلى')+'</span></div>'
  +'<div class="it" data-ic="bell" data-k="mute">'+ic('bell')+'<span>'+(muted?'إلغاء الكتم':'كتم الإشعارات')+'</span></div>'
  +'<div class="it" data-ic="in" data-k="arch">'+ic('in')+'<span>'+(archived?'إلغاء الأرشفة':'أرشفة')+'</span></div>';
 sheet(h);
 bindSheetItems($('shBody'),function(a){
  if(a==='pin'){pinSet(k,!pinned);toast(pinned?'اتشالت من المثبتة':'اتثبتت في الأعلى')}
  else if(a==='arch'){archSet(k,!archived);toast(archived?'رجعت للقائمة':'اتأرشفت')}
  else if(a==='mute'){
   muteSet(k,!muted);
   if(k.slice(0,2)==='d:')GA.rpc('c_thread_set',{p_with:k.slice(2),p_muted:!muted}).catch(function(){});
   toast(muted?'الكتم اتشال':'اتكتمت');
  }
 });
}
function renderList(){
 var h='';
 if(W.tab==='chats'){
  if(!W.threads.length)h='<div class="empty">مفيش محادثات لسه.<br>اضغط + واختار حد تبدأ تكلمه.</div>';
  var _arch=archGet();
  var _vis=W.threads.filter(function(t){return _arch.indexOf('d:'+t.peer_id)<0});
  if(_arch.length)h+='<div class="row archrow" data-k="arch">'+ic('in')+'<div class="txt"><div class="top"><div class="nm">المؤرشفة</div></div><div class="lb"><span class="t">'+_arch.length+' محادثة</span></div></div></div>';
  sortPinned(_vis,function(t){return 'd:'+t.peer_id}).forEach(function(t){
   var u=Number(t.unread||0);
   h+='<div class="row'+(W.peer&&W.peer.id===t.peer_id?' on':'')+'" data-k="d:'+esc(t.peer_id)+'" data-nm="'+esc(t.peer_name)+'">'
    +avatarHTML(t.peer_name,t.peer_photo,'')
    +'<div class="txt"><div class="top"><div class="nm">'+esc(t.peer_name)+'</div><div class="tm'+(u?' un':'')+'">'+esc(daylbl(t.at))+'</div></div>'
    +'<div class="lb">'+(t.from_me?'<span class="tk">'+ic(t.seen?'ticks':'tick')+'</span>':'')+'<span class="t">'+esc(previewOf(t.body,t.kind))+'</span>'+rowIcons('d:'+t.peer_id)+'</div>'
    +(labelsFor({id:t.peer_id}).length?'<div class="lchips small">'+labelsFor({id:t.peer_id}).map(function(l){return '<span class="lchip" style="background:'+(LCOL[l.color]||LCOL.blue)+'22;color:'+(LCOL[l.color]||LCOL.blue)+';border-color:'+(LCOL[l.color]||LCOL.blue)+'55">'+esc(l.name)+'</span>'}).join('')+'</div>':'')
    +'</div>'
    +(u?'<div class="badge">'+(u>99?'99+':u)+'</div>':'')+'</div>';
  });
 }else if(W.tab==='groups'){
  if(!W.groups.length)h='<div class="empty">مفيش جروبات.<br>من القائمة اعمل جروب جديد.</div>';
  var _arch2=archGet();
  sortPinned(W.groups.filter(function(g){return _arch2.indexOf('g:'+g.gid)<0}),function(g){return 'g:'+g.gid}).forEach(function(g){
   var u=Number(g.unread||0);
   h+='<div class="row'+(W.peer&&W.peer.gid===g.gid?' on':'')+'" data-k="g:'+esc(g.gid)+'" data-nm="'+esc(g.name)+'">'
    +avatarHTML(g.name,g.photo,'')
    +'<div class="txt"><div class="top"><div class="nm">'+esc(g.name)+'</div><div class="tm'+(u?' un':'')+'">'+esc(daylbl(g.at))+'</div></div>'
    +'<div class="lb"><span class="t">'+esc((g.sender?g.sender+': ':'')+previewOf(g.body,g.kind))+'</span>'+rowIcons('g:'+g.gid)+'</div></div>'
    +(u?'<div class="badge">'+(u>99?'99+':u)+'</div>':'')+'</div>';
  });
 }else{
  h='<div id="updWrap"></div>';
 }
 $('list').innerHTML=h;
 if(W.tab==='updates'){if(window.renderUpdates)renderUpdates();return}
 [].forEach.call($('list').querySelectorAll('.row'),function(r){
  r.onclick=function(){
   var k=r.getAttribute('data-k');
   if(k==='arch'){openArchive();return}
   if(k.slice(0,2)==='d:')openChat({id:k.slice(2),name:r.getAttribute('data-nm')});
   else openChat({gid:k.slice(2),name:r.getAttribute('data-nm')});
  };
  var hold=0;
  r.oncontextmenu=function(e){e.preventDefault();rowMenu(r.getAttribute('data-k'),r.getAttribute('data-nm'))};
  r.addEventListener('touchstart',function(){hold=setTimeout(function(){hold=0;rowMenu(r.getAttribute('data-k'),r.getAttribute('data-nm'))},480)},{passive:true});
  r.addEventListener('touchend',function(){if(hold){clearTimeout(hold);hold=0}},{passive:true});
  r.addEventListener('touchmove',function(){if(hold){clearTimeout(hold);hold=0}},{passive:true});
 });
}
function avatarHTML(name,photo,cls){
 if(photo)return '<div class="av '+(cls||'')+'"><img src="'+esc(mediaURL(photo))+'" alt="" onerror="this.remove()"></div>';
 return '<div class="av '+(cls||'')+'">'+esc(ini(name))+'</div>';
}
function previewOf(body,kind){
 var b=String(body||'');
 if(b.indexOf('\u0001POLL:')===0){try{return 'استطلاع: '+JSON.parse(b.slice(6)).q}catch(e){return 'استطلاع'}}
 if(b.indexOf('\u0001EVENT:')===0){try{return 'مناسبة: '+JSON.parse(b.slice(7)).t}catch(e){return 'مناسبة'}}
 if(kind==='img')return b||'صورة';
 if(kind==='voice')return 'رسالة صوتية';
 if(kind==='video')return 'فيديو';
 if(kind==='sticker')return 'ملصق';
 if(kind==='file')return b||'ملف';
 if(kind==='loc')return 'موقع';
 if(kind==='contact')return 'جهة اتصال';
 return b;
}

/* ---------- presence: typing + last seen ---------- */
var TYP={sent:0,tm:0};
function subBase(){
 if(!W.peer){var c=$('csub');if(c)c.textContent='';return}
 if(W.peer.gid){$('csub').textContent='جروب';return}
 $('csub').textContent=W.peer.seen?('آخر ظهور '+daylbl(W.peer.seen)):'';
}
function showTyping(){
 if(!W.peer||W.peer.gid)return;
 $('csub').textContent='يكتب...';
 clearTimeout(TYP.tm);TYP.tm=setTimeout(subBase,3600);
}
function sendTyping(){
 if(!W.peer||W.peer.gid||!W.rtCh||!W.me)return;
 var now=Date.now();if(now-TYP.sent<2200)return;TYP.sent=now;
 try{W.rtCh.send({type:'broadcast',event:'typing',payload:{s:W.me.id,r:W.peer.id}})}catch(e){}
}
function loadSeen(){
 if(!W.peer||W.peer.gid)return;
 var peer=W.peer;
 GA.rpc('c_lastseen',{p_with:peer.id}).then(function(t){
  peer.seen=t;
  if(W.peer===peer&&(($('csub').textContent||'').indexOf('يكتب')<0))subBase();
 }).catch(function(){});
}

/* ---------- open / close ---------- */
function openChat(p){
 W.peer=p;MSG.map={};MSG.reply=null;MSG.oldest=0;W.lastId=0;
 (function(){var src=p.gid?W.groups:W.threads;for(var i=0;i<src.length;i++){var r=src[i];
  if((p.gid&&r.gid===p.gid)||(!p.gid&&r.peer_id===p.id)){p.unread=Number(r.unread||0);break}}})();
 document.body.classList.add('open');
 $('empty').classList.add('hide');$('conv').classList.remove('hide');
 $('msgs').innerHTML='';
 $('cnm').textContent=p.name||'';
 $('csub').textContent=p.gid?'جروب':'';
 var cav=$('cav');cav.className='av sm';cav.innerHTML=p.photo?('<img src="'+esc(mediaURL(p.photo))+'" alt="">'):esc(ini(p.name));
 $('pinbar').classList.add('hide');
 if(p.gid)loadGMem();else menClose();
 loadSeen();
 $('cacts').innerHTML=(p.gid?'<button data-a="ginfo">'+ic('info')+'</button>':'<button data-a="call">'+ic('phone')+'</button><button data-a="menu">'+ic('more')+'</button>');
 $('cacts').onclick=function(e){var b=e.target.closest('button[data-a]');if(!b)return;chatAction(b.getAttribute('data-a'))};
 setReply(null);renderList();
 loadPin();loadMsgs(true);
 try{history.pushState({chat:1},'');W.chatPushed=true}catch(e){}
}
function closeChat(){
 document.body.classList.remove('open');
 $('conv').classList.add('hide');$('empty').classList.remove('hide');
 W.peer=null;setReply(null);closeSheet();renderList();
}
$('back').onclick=function(){closeChat()};
function chatAction(a){
 if(a==='call'&&window.callStart)return callStart('voice');
 if(a==='menu')return chatMenu();
 if(a==='ginfo'&&window.openGroupInfo)return openGroupInfo(W.peer.gid);
}

/* ---------- messages ---------- */
function loadMsgs(full){
 if(!W.peer||MSG.loading)return;
 MSG.loading=true;
 var p=W.peer.gid?GA.rpc('c_gmsgs',{p_gid:W.peer.gid,p_after:full?0:W.lastId}):GA.rpc('c_msgs',{p_with:W.peer.id,p_after:full?0:W.lastId});
 p.then(function(rows){
  MSG.loading=false;
  rows=rows||[];
  if(full){MSG.map={};W.lastId=0;$('msgs').innerHTML=''}
  var added=0;
  rows.forEach(function(m){
   var id=String(m.id);
   if(MSG.map[id]){updateMsg(m);return}
   MSG.map[id]=m;added++;
   if(Number(m.id)>W.lastId)W.lastId=Number(m.id);
   $('msgs').appendChild(bubble(m));
  });
  if(added){sortMsgs();renderDaySeps();if(full&&W.peer&&W.peer.unread)unreadDivider(W.peer.unread);scrollBottom(rows.length<3);}
  if(!MSG.map[Object.keys(MSG.map)[0]]){}
  if(full&&W.peer&&!W.peer.gid&&rows.length){GA.rpc('c_seen',{p_with:W.peer.id}).catch(function(){});loadThreads()}
  if(full&&W.peer&&W.peer.gid&&rows.length){GA.rpc('c_gseen',{p_gid:W.peer.gid}).catch(function(){});loadGroups()}
 }).catch(function(){MSG.loading=false});
}
function unreadDivider(n){
 var box=$('msgs');if(!box||!n)return;
 var ins=[].slice.call(box.children).filter(function(x){return x.classList&&x.classList.contains('bub')&&x.classList.contains('in')});
 if(!ins.length)return;
 var target=ins[Math.max(0,ins.length-n)];
 if(!target)return;
 var d=document.createElement('div');d.className='unreaddiv';d.innerHTML='<span>رسايل غير مقروءة</span>';
 box.insertBefore(d,target);
}
function renderDaySeps(){
 var box=$('msgs');if(!box)return;
 [].forEach.call(box.querySelectorAll('.daysep'),function(n){if(n.parentNode)n.parentNode.removeChild(n)});
 var nodes=[].slice.call(box.children).filter(function(n){return n.dataset&&n.dataset.id});
 var last=null;
 nodes.forEach(function(n){
  var m=MSG.map[n.dataset.id];if(!m||!m.at)return;
  var k=new Date(m.at).toDateString();
  if(k!==last){last=k;var sp=document.createElement('div');sp.className='daysep';sp.innerHTML='<span>'+esc(dayName(m.at))+'</span>';box.insertBefore(sp,n)}
 });
}
function sortMsgs(){
 var box=$('msgs'),nodes=[].slice.call(box.children).filter(function(n){return n.dataset&&n.dataset.id});
 nodes.sort(function(a,b){return Number(a.dataset.id)-Number(b.dataset.id)});
 nodes.forEach(function(n){box.appendChild(n)});
}
function updateMsg(m){
 var n=$('msgs').querySelector('[data-id="'+m.id+'"]');
 if(!n)return;
 var nn=bubble(m);n.replaceWith(nn);renderDaySeps();
}
function keyOf(m){return String(m.id)}

function bubble(m){
 var out=!!m.from_me;
 var d=document.createElement('div');
 d.className='bub '+(out?'out':'in');
 d.dataset.id=m.id;
 var body=String(m.body||'');
 var kind=m.kind||'msg';
 var del=!!m.deleted;
 var h='';
 if(m.fwd)h+='<span class="fwdmark">تم التحويل</span>';
 if(m.reply_to&&(m.reply_body!=null||m.rbody!=null)){
  var rb=(m.reply_body!=null?m.reply_body:m.rbody)||'';
  var rk=m.reply_kind||m.rkind||'msg';
  h+='<span class="q" data-jump="'+esc(m.reply_to)+'"><b>'+(m.reply_from===undefined?(m.rfrom||''):(m.reply_from?'انت':'هو'))+'</b><span>'+esc(previewOf(rb,rk))+'</span></span>';
 }
 if(!out&&W.peer&&W.peer.gid&&m.sender)h+='<span class="sender">'+esc(m.sender)+'</span>';
 if(del){h+='<span class="t">'+ic('block')+' تم حذف الرسالة</span>';}
 else if(kind==='msg'){
  if(body.indexOf('\u0001POLL:')===0){h+=pollHTML(body.slice(6),m)}
  else if(body.indexOf('\u0001EVENT:')===0){h+=eventHTML(body.slice(7),m)}
  else h+='<span class="t">'+menify(esc(body))+'</span>';
 }else if(kind==='img'){
  h+='<span class="mimg"><img alt="" data-src="'+esc(m.mpath||'')+'">'+(body?'<span class="cap">'+esc(body)+'</span>':'')+'</span>';
 }else if(kind==='voice'){
  h+=voiceHTML(m);
 }else if(kind==='video'){
  h+='<span class="mfile" data-open="video">'+ic('video')+'<span class="fn">فيديو · '+esc(fmtSize(m.msize))+'</span></span>';
 }else if(kind==='sticker'){
  h+='<span class="mstick"><img alt="" data-src="'+esc(m.mpath||'')+'"></span>';
 }else if(kind==='file'){
  h+='<span class="mfile" data-open="file">'+ic('file')+'<span class="fn">'+esc(body||String(m.mpath||'').split('/').pop()||'ملف')+' · '+esc(fmtSize(m.msize))+'</span></span>';
 }else if(kind==='loc'){
  h+='<span class="mloc" data-open="loc">'+ic('loc')+'<span>'+esc(body||'موقع')+'</span></span>';
 }else if(kind==='contact'){
  h+='<span class="mloc" data-open="contact">'+ic('user')+'<span>'+esc(body||'جهة اتصال')+'</span></span>';
 }else{
  h+='<span class="t">'+esc(body)+'</span>';
 }
 if(m.starred&&!del)h+='<span class="st">'+ic('star')+'</span>';
 var tick='';
 if(out&&!del){
  if(m.pending)tick=ic('clock');
  else if(m.seen)tick='<span class="read">'+ic('ticks')+'</span>';
  else tick=ic(m.delivered?'ticks':'tick');
 }
 h+='<span class="meta">'+(m.edited&&!del?'<span class="edmark">تم التعديل</span>':'')+(tick?'<span class="tk">'+tick+'</span>':'')+'<span>'+esc(hhmm(m.at))+'</span></span>';
 h+='<button class="more" data-more="1">'+ic('more')+'</button>';
 d.innerHTML=h;
 wireBubble(d,m);
 return d;
}
function wireBubble(d,m){
 var img=d.querySelector('img[data-src]');
 if(img){
  var p=img.getAttribute('data-src');
  if(p)srcFor(p).then(function(u){img.src=u}).catch(function(){img.style.cssText='min-width:120px;min-height:80px;background:#1f2c33'});
  var mimg=d.querySelector('.mimg');
  if(mimg)mimg.onclick=function(e){e.stopPropagation();if(p)openLb(p)};
 }
 var q=d.querySelector('.q[data-jump]');
 if(q)q.onclick=function(e){e.stopPropagation();jumpTo(Number(q.getAttribute('data-jump')))};
 var more=d.querySelector('[data-more]');
 if(more)more.onclick=function(e){e.stopPropagation();msgMenu(m)};
 d.oncontextmenu=function(e){e.preventDefault();if(SEL.on)selToggle(String(m.id));else msgMenu(m)};
 d.onclick=function(e){if(SEL.on){e.stopPropagation();selToggle(String(m.id))}};
 var hold=0;
 d.addEventListener('touchstart',function(){hold=setTimeout(function(){hold=0;if(SEL.on)selToggle(String(m.id));else selEnter(String(m.id))},480)},{passive:true});
 d.addEventListener('touchend',function(){if(hold){clearTimeout(hold);hold=0}},{passive:true});
 d.addEventListener('touchmove',function(){if(hold){clearTimeout(hold);hold=0}},{passive:true});
 var sx=0,sy=0,swiped=false;
 d.addEventListener('touchstart',function(e){var t=e.touches[0];if(!t)return;sx=t.clientX;sy=t.clientY;swiped=false},{passive:true});
 d.addEventListener('touchmove',function(e){
  var t=e.touches[0];if(!t||swiped)return;
  var dx=t.clientX-sx,dy=Math.abs(t.clientY-sy);
  if(dx>54&&dy<40){swiped=true;setReply(m)}
 },{passive:true});
 var vp=d.querySelector('[data-vp]');
 if(vp)vp.onclick=function(e){e.stopPropagation();playVoice(d,m,vp)};
 var sk=d.querySelector('[data-seek]');
 if(sk)sk.onclick=function(e){e.stopPropagation();seekVoice(e)};
 var spb=d.querySelector('[data-spd]');
 if(spb)spb.onclick=function(e){e.stopPropagation();cycleSpeed(spb)};
 var o=d.querySelector('[data-open]');
 if(o)o.onclick=function(e){e.stopPropagation();openMedia(m,o.getAttribute('data-open'))};
 var pb=d.querySelectorAll('[data-poll]');
 [].forEach.call(pb,function(b){b.onclick=function(e){e.stopPropagation();GA.rpc('c_poll_vote',{p_msg:m.id,p_opt:Number(b.getAttribute('data-poll'))}).then(function(r){applyPoll(d,r,m)}).catch(function(){toast('مش قادر أسجل صوتك')})}});
 var eb=d.querySelectorAll('[data-rsvp]');
 [].forEach.call(eb,function(b){b.onclick=function(e){e.stopPropagation();GA.rpc('c_event_rsvp',{p_msg:m.id,p_state:b.getAttribute('data-rsvp')}).then(function(r){applyEvent(d,r,m)}).catch(function(){toast('مش قادر أسجل ردك')})}});
}
function jumpTo(id){
 var n=$('msgs').querySelector('[data-id="'+id+'"]');
 if(!n){toast('الرسالة دي مش محمّلة');return}
 n.scrollIntoView({behavior:'smooth',block:'center'});
 n.classList.remove('flash');void n.offsetWidth;n.classList.add('flash');
}

/* ---------- poll / event ---------- */
function pollHTML(js,m){
 var p={};try{p=JSON.parse(js)}catch(e){return '<span class="t">استطلاع</span>'}
 var o=p.o||[],q=p.q||'';
 var h='<span class="poll"><span class="pq">'+esc(q)+'</span>';
 o.forEach(function(txt,i){
  h+='<span class="po" data-poll="'+i+'"><span class="pfill"></span><span class="pl">'+esc(txt)+'</span><span class="pc"></span></span>';
 });
 h+='<span class="pinfo" style="font-size:12px;opacity:.75"></span></span>';
 return h;
}
function applyPoll(node,r,m){
 if(!r)return;
 var counts=r.counts||r.c||r.votes||[];
 var mine=r.mine!=null?r.mine:r.my;
 var os=node.querySelectorAll('.po');
 var total=0;
 if(Array.isArray(counts))counts.forEach(function(c){total+=Number(c)||0});
 [].forEach.call(os,function(el,i){
  var c=Array.isArray(counts)?Number(counts[i]||0):0;
  var f=el.querySelector('.pfill');if(f)f.style.width=(total?(100*c/total):0)+'%';
  var pc=el.querySelector('.pc');if(pc)pc.textContent=c||'';
  el.classList.toggle('v',mine===i||(Array.isArray(mine)&&mine.indexOf(i)>=0));
 });
 var inf=node.querySelector('.pinfo');if(inf)inf.textContent=(r.total!=null?r.total:total)+' صوت';
}
function loadPoll(node,m){
 GA.rpc('c_poll_state',{p_msg:m.id}).then(function(r){applyPoll(node,r,m)}).catch(function(){});
}
function eventHTML(js,m){
 var e={};try{e=JSON.parse(js)}catch(err){return '<span class="t">مناسبة</span>'}
 var h='<span class="evt"><span class="et">'+esc(e.t||'مناسبة')+'</span><span class="ei">'
  +'<span>'+esc(e.at?String(e.at).replace('T',' '):'')+'</span>'
  +(e.pl?'<span>'+esc(e.pl)+'</span>':'')
  +'</span><span class="ebtns"><button data-rsvp="going">هاجي</button><button data-rsvp="not">مش هقدر</button></span>'
  +'<span class="econt"><span class="egoing"></span><span class="enot"></span></span></span>';
 return h;
}
function applyEvent(node,r){
 if(!r)return;
 var g=node.querySelector('.egoing'),n=node.querySelector('.enot');
 var going=r.going!=null?r.going:(r.g||0), not=r.not!=null?r.not:(r.n||0);
 if(g)g.textContent='هاجي: '+(Array.isArray(going)?going.length:going);
 if(n)n.textContent='مش هقدر: '+(Array.isArray(not)?not.length:not);
 var mine=r.mine||r.my;
 [].forEach.call(node.querySelectorAll('[data-rsvp]'),function(b){b.classList.toggle('on',b.getAttribute('data-rsvp')===mine)});
}
function loadEvent(node,m){GA.rpc('c_event_state',{p_msg:m.id}).then(function(r){applyEvent(node,r)}).catch(function(){})}

/* ---------- voice ---------- */
function voiceHTML(m){
 return '<span class="mvoice"><button class="vplay" data-vp="1">'+ic('play')+'</button>'
  +'<span class="vbar" data-seek="1"><span class="vfill"></span></span>'
  +'<span class="vtime">'+esc(fmtDur(m.mdur))+'</span>'
  +'<button class="vspd" data-spd="1">1×</button></span>';
}
function seekVoice(e){
 if(!VCUR||!VCUR.au||!isFinite(VCUR.au.duration)||!VCUR.au.duration)return;
 var bar=e.currentTarget;var r=bar.getBoundingClientRect();
 var x=(e.clientX-r.left)/Math.max(1,r.width);
 VCUR.au.currentTime=Math.max(0,Math.min(1,x))*VCUR.au.duration;
}
function cycleSpeed(btn){
 if(!VCUR||!VCUR.au)return;
 var rates=[1,1.5,2];
 var i=rates.indexOf(Number(VCUR.au.playbackRate)||1);
 var next=rates[(i+1)%rates.length];
 VCUR.au.playbackRate=next;
 btn.textContent=next+'×';
}


var VCUR=null;
function playVoice(node,m,btn){
 if(!m.mpath){toast('الرسالة لسه بترفع');return}
 if(VCUR&&VCUR.node===node){
  if(VCUR.au.paused){VCUR.au.play();btn.innerHTML=ic('pause')}
  else{VCUR.au.pause();btn.innerHTML=ic('play')}
  return;
 }
 if(VCUR&&VCUR.au)VCUR.au.pause();
 srcFor(m.mpath).then(function(u){
  var au=new Audio(u);au.preload='metadata';
  var fill=node.querySelector('.vfill'),tm=node.querySelector('.vtime');
  VCUR={au:au,node:node};
  au.addEventListener('timeupdate',function(){if(au.duration&&isFinite(au.duration)&&fill)fill.style.width=(100*au.currentTime/au.duration)+'%'});
  au.addEventListener('loadedmetadata',function(){if(isFinite(au.duration)&&tm)tm.textContent=fmtDur(au.duration)});
  au.addEventListener('ended',function(){btn.innerHTML=ic('play');if(fill)fill.style.width='0%'});
  btn.innerHTML=ic('pause');
  au.play().catch(function(){toast('مش قادر أشغل الرسالة')});
 }).catch(function(){toast('مش قادر أشغل الرسالة')});
}

/* ---------- media open ---------- */
function openMedia(m,what){
 if(what==='file'||what==='video'){
  srcFor(m.mpath).then(function(u){
   var a=document.createElement('a');a.href=u;a.download=String(m.body||'wavo');a.target='_blank';document.body.appendChild(a);a.click();a.remove();
  }).catch(function(){toast('مش قادر أنزّل الملف')});
  return;
 }
 if(what==='loc'){
  var b=String(m.body||'');var mm=b.match(/(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/);
  if(mm)window.open('https://maps.google.com/?q='+mm[1]+','+mm[2],'_blank');
  else toast(b);
  return;
 }
 if(what==='contact'){copyText(String(m.body||''));return}
}

/* ---------- multi-select ---------- */
var SEL={on:false,ids:{}};
function selEnter(id){SEL.on=true;SEL.ids={};selToggle(id)}
function selToggle(id){
 if(SEL.ids[id])delete SEL.ids[id];else SEL.ids[id]=1;
 var n=$('msgs').querySelector('[data-id="'+id+'"]');
 if(n)n.classList.toggle('sel',!!SEL.ids[id]);
 selPaint();
}
function selPaint(){
 var n=Object.keys(SEL.ids).length;
 var bar=document.getElementById('selbar');
 if(!SEL.on||!n){selExit();return}
 if(!bar){
  bar=document.createElement('div');bar.id='selbar';bar.className='selbar';
  $('comp').parentNode.insertBefore(bar,$('comp'));
 }
 $('comp').classList.add('hide');
 bar.innerHTML='<button id="selx" aria-label="إلغاء">'+ic('close')+'</button><b>'+n+'</b><span class="sp"></span>'
  +'<button data-s="copy" aria-label="نسخ">'+ic('copy')+'</button>'
  +'<button data-s="fwd" aria-label="تحويل">'+ic('fwd')+'</button>'
  +'<button data-s="star" aria-label="نجمة">'+ic('star')+'</button>'
  +'<button data-s="del" aria-label="حذف">'+ic('trash')+'</button>';
 bar.querySelector('#selx').onclick=function(){selExit()};
 bar.onclick=function(e){var b=e.target.closest('[data-s]');if(!b)return;selAction(b.getAttribute('data-s'))};
}
function selExit(){
 SEL.on=false;SEL.ids={};
 var bar=document.getElementById('selbar');if(bar&&bar.parentNode)bar.parentNode.removeChild(bar);
 var c=$('comp');if(c)c.classList.remove('hide');
 [].forEach.call($('msgs').querySelectorAll('.bub.sel'),function(n){n.classList.remove('sel')});
}
function selMsgs(){return Object.keys(SEL.ids).map(function(id){return MSG.map[id]}).filter(Boolean)}
function selAction(a){
 var list=selMsgs();if(!list.length){selExit();return}
 if(a==='copy'){copyText(list.map(function(m){return previewOf(m.body,m.kind)}).join('\n'));selExit();return}
 if(a==='star'){
  list.forEach(function(m){GA.rpc('c_star',{p_id:m.id,p_on:true}).then(function(){m.starred=true;updateMsg(m)}).catch(function(){})});
  toast('اتحطت نجمة');selExit();return;
 }
 if(a==='fwd'){selForward(list);return}
 if(a==='del'){selDelete(list);return}
}
function selForward(list){
 GA.rpc('c_people').then(function(rows){
  var h='<div class="hd">تحويل '+list.length+' رسالة</div>';
  (rows||[]).forEach(function(p){h+='<div class="it" data-ic="user" data-k="'+esc(p.id)+'">'+ic('user')+'<span>'+esc(p.name)+'</span></div>'});
  sheet(h);
  bindSheetItems($('shBody'),function(k){
   var i=0;
   (function step(){
    if(i>=list.length){toast('اتحولت');selExit();loadThreads();return}
    GA.rpc('c_forward',{p_id:list[i++].id,p_to:k}).then(step).catch(step);
   })();
  });
 });
}
function selDelete(list){
 sheet('<div class="hd">حذف '+list.length+' رسالة</div><div class="it red" data-k="yes">'+ic('trash')+'<span>احذف</span></div>');
 bindSheetItems($('shBody'),function(k){
  if(k!=='yes')return;
  var i=0;
  (function step(){
   if(i>=list.length){toast('اتحذفت');selExit();loadMsgs(true);return}
   var m=list[i++];
   GA.rpc('c_msg_del',{p_id:m.id,p_all:!!m.from_me}).then(step).catch(step);
  })();
 });
}
/* ---------- reply bar ---------- */
function setReply(m){
 MSG.reply=m;
 var r=$('rbar');
 if(!m){r.classList.add('hide');r.innerHTML='';return}
 var nm=m.from_me?'انت':(W.peer&&W.peer.name||'');
 r.innerHTML='<div class="rb"><b>'+esc(nm)+'</b><span>'+esc(previewOf(m.body,m.kind))+'</span></div><button id="rx">'+ic('close')+'</button>';
 r.classList.remove('hide');
 $('rx').onclick=function(){setReply(null)};
 $('ta').focus();
}

/* ---------- composer ---------- */
function taGrow(){var t=$('ta');t.style.height='auto';t.style.height=Math.min(120,t.scrollHeight)+'px';paintSend()}
function paintSend(){
 var has=$('ta').value.trim().length>0;
 $('bSend').innerHTML=ic(has?'send':'mic');
 $('bSend').classList.toggle('rec',!has);
}

/* ---------- @mention picker (groups) ---------- */
var MEN={open:false,start:-1};
function menify(s){try{return s.replace(/@([\p{L}\p{N}_]{2,20})/gu,'<span class="men">@$1</span>')}catch(e){return s}}
function loadGMem(){
 if(!W.peer||!W.peer.gid){W.gmem=[];return Promise.resolve([])}
 return GA.rpc('c_gmembers',{p_gid:W.peer.gid}).then(function(rows){W.gmem=rows||[];return W.gmem}).catch(function(){W.gmem=[];return []});
}
function menClose(){var el=$('menlist');if(el&&el.parentNode)el.parentNode.removeChild(el);MEN.open=false;MEN.start=-1}
function menRender(q){
 var list=(W.gmem||[]).filter(function(m){
  var n=String(m.name||'');
  return !q||n.toLowerCase().indexOf(q.toLowerCase())>=0;
 }).slice(0,6);
 if(!list.length)return menClose();
 var el=$('menlist');
 if(!el){el=document.createElement('div');el.id='menlist';el.className='menlist';$('comp').parentNode.insertBefore(el,$('comp'))}
 el.innerHTML=list.map(function(m){
  return '<div class="menrow" data-mn="'+esc(m.name||'')+'"><div class="av xs">'+esc(ini(m.name))+'</div><span>'+esc(m.name||'')+'</span></div>';
 }).join('');
 [].forEach.call(el.querySelectorAll('.menrow'),function(r){
  r.onclick=function(){
   var ta=$('ta'),nm=r.getAttribute('data-mn');
   var v=ta.value,s=MEN.start>=0?MEN.start:v.lastIndexOf('@');
   var cur=ta.selectionEnd==null?v.length:ta.selectionEnd;
   var head=v.slice(0,s)+'@'+nm+' ';
   ta.value=head+v.slice(cur);
   ta.selectionStart=ta.selectionEnd=head.length;
   menClose();ta.focus();taGrow();
  };
 });
 MEN.open=true;
}
function menCheck(){
 var ta=$('ta');
 if(!ta||!W.peer||!W.peer.gid)return menClose();
 var v=ta.value,c=ta.selectionStart==null?v.length:ta.selectionStart;
 var upto=v.slice(0,c),at=upto.lastIndexOf('@');
 if(at<0||/\s/.test(upto.slice(at+1)))return menClose();
 MEN.start=at;menRender(upto.slice(at+1));
}
window.menCheck=menCheck;

$('ta').addEventListener('input',function(){taGrow();sendTyping()});
$('ta').addEventListener('input',function(){menCheck()});
$('ta').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&window.innerWidth>760){e.preventDefault();sendText()}});
$('bSend').onclick=function(){if($('ta').value.trim())sendText();else startRec()};
/* ---------- offline outbox ---------- */
function outGet(){return lsGet('wavo_out')}
function outAdd(it){var a=outGet();a.push(it);lsSet('wavo_out',a)}
function outCount(){return outGet().length}
function outFlush(){
 var a=outGet();if(!a.length)return;
 var it=a[0];
 var call=it.gid?GA.rpc('c_gsend',{p_gid:it.gid,p_body:it.body,p_reply:null})
               :GA.rpc('c_send',{p_to:it.to,p_body:it.body,p_reply:null});
 call.then(function(){
  var b=outGet();b.shift();lsSet('wavo_out',b);
  if(W.peer&&((it.gid&&W.peer.gid===it.gid)||(!it.gid&&!W.peer.gid&&W.peer.id===it.to)))loadMsgs(true);
  loadThreads();loadGroups();
  outFlush();
 }).catch(function(){});
}
window.addEventListener('online',function(){if(outCount()){toast('النت رجع، ببعت الطابور');outFlush()}});
setInterval(function(){if(navigator.onLine&&outCount())outFlush()},15000);
/* ---------- push notifications ---------- */
var VAPID_PUB='BBgQK03tVfCokwwbhBqzS8CJYp3sV7NKjqgDrLbcJDHBawasHY_4Oci4OCMVPINR7zV3hFP_eUQ9Fen__2xhib8';
function b64u(str){
 var p='='.repeat((4-str.length%4)%4);
 var b=atob((str+p).replace(/-/g,'+').replace(/_/g,'/'));
 var u=new Uint8Array(b.length);
 for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 return u;
}
function pushOn(quiet){
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){if(!quiet)toast('المتصفح مش بيدعم التنبيهات');return Promise.resolve(false)}
 function doSub(){
  return navigator.serviceWorker.register('sw.js').then(function(reg){
   return navigator.serviceWorker.ready.then(function(){
    return reg.pushManager.getSubscription().then(function(sub){
     return sub||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUB)});
    });
   });
  }).then(function(sub){
   var j=sub.toJSON();
   return GA.rpc('c_push_sub',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth}).then(function(){return true});
  });
 }
 if(Notification.permission==='granted')return doSub().then(function(ok){if(!quiet)toast('التنبيهات شغالة');return ok}).catch(function(){return false});
 if(quiet)return Promise.resolve(false);
 if(Notification.permission==='denied'){toast('التنبيهات مرفوضة من إعدادات المتصفح');return Promise.resolve(false)}
 return Notification.requestPermission().then(function(p){
  if(p!=='granted'){toast('محتاج إذن التنبيهات');return false}
  return doSub();
 }).then(function(ok){if(ok)toast('التنبيهات اتفعّلت');return ok}).catch(function(){toast('مش قادر أفعّل التنبيهات');return false});
}
window.pushOn=pushOn;
function sendText(){
 var t=$('ta').value.trim();if(!t||!W.peer)return;
 $('ta').value='';taGrow();
 var rp=MSG.reply;setReply(null);
 var fake={id:'p'+Date.now(),body:t,at:new Date().toISOString(),from_me:true,pending:true,kind:'msg',
  reply_to:rp?rp.id:null,reply_body:rp?rp.body:null,reply_from:rp?!!rp.from_me:false,reply_kind:rp?(rp.kind||'msg'):null};
 var node=bubble(fake);$('msgs').appendChild(node);scrollBottom(true);
 var call=W.peer.gid?GA.rpc('c_gsend',{p_gid:W.peer.gid,p_body:t,p_reply:rp?rp.id:null})
                     :GA.rpc('c_send',{p_to:W.peer.id,p_body:t,p_reply:rp?rp.id:null});
 call.then(function(){node.remove();return loadMsgs(true)}).then(function(){loadThreads();loadGroups()})
  .catch(function(){
   node.querySelector('.meta').innerHTML='<span class="tk">'+ic('clock')+'</span>';
   outAdd({to:W.peer?W.peer.id:null,gid:W.peer?W.peer.gid:null,body:t});
   toast('مفيش نت، الرسالة في الطابور وهتتبعت لوحدها');
  });
}

/* ---------- attach ---------- */
/* ---------- notification sound ---------- */
var AUD={ctx:null};
function beep(){
 try{
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!AUD.ctx)AUD.ctx=new AC();
  var c=AUD.ctx;
  if(c.state==='suspended')c.resume().catch(function(){});
  var o=c.createOscillator(),g=c.createGain();
  o.type='sine';o.frequency.value=880;
  o.connect(g);g.connect(c.destination);
  var t0=c.currentTime;
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(0.12,t0+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+0.28);
  o.start(t0);o.stop(t0+0.3);
 }catch(e){}
}
window.beep=beep;
/* ---------- emoji picker ---------- */
var EMOJIS='😀 😃 😄 😁 😆 😅 😂 🙂 😉 😊 😍 😘 😙 😚 😋 😛 😜 😝 🤗 🤔 🤨 😐 😑 😶 🙄 😏 😣 😥 😮 🤐 😯 😪 😫 😴 😌 😷 🤒 🤕 🤑 🤠 😎 🤓 🧐 😕 😟 🙁 😲 😳 😦 😧 😨 😰 😢 😭 😱 😖 😞 😓 😩 😤 😡 😠 🤬 😈 💀 👍 👎 👌 ✌ 🤞 🤟 🤘 👊 ✊ 👏 🙌 🙏 💪 ❤ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💯 🔥 ⭐ ✨ 🎉 🎊 🎁 🌹 🌸 🌞 🌙 ☀ 🌧 ⚡ ❄ 🍀 🍕 🍔 🍟 ☕ 🍵 🚗 ✈ 🏠 📱 💻 📷 🎧 ⚽ 🏀 🎮 🎯 📌 ✅ ❌ ⏰ 🔔 💬 📞'.split(' ');
function emojiPanel(){
 var p=document.getElementById('emojip');
 if(p&&p.parentNode){p.parentNode.removeChild(p);return}
 p=document.createElement('div');p.id='emojip';p.className='emojip';
 p.innerHTML=EMOJIS.map(function(e){return '<button type="button" aria-label="'+e+'">'+e+'</button>'}).join('');
 var comp=$('comp');
 comp.parentNode.insertBefore(p,comp);
 p.onclick=function(e){
  var b=e.target.closest('button');if(!b)return;
  var t=$('ta'),ch=b.textContent,s=t.selectionStart||t.value.length;
  t.value=t.value.slice(0,s)+ch+t.value.slice(s);
  t.selectionStart=t.selectionEnd=s+ch.length;
  taGrow();sendTyping();t.focus();
 };
}
$('bEmoji').onclick=function(){emojiPanel()};

/* ---------- sticker picker ---------- */
function stickerPanel(){
 if(!W.peer)return;
 GA.rpc('c_pack_list').then(function(rows){
  var packs=Array.isArray(rows)?rows:[];
  if(!packs.length){toast('مفيش حزم. اعمل حزمة من الإعدادات');return}
  var h='<div class="hd">ملصق</div><div class="stwrap">';
  if(packs.length>1)h+='<div class="sttabs">'+packs.map(function(p,i){
   return '<button type="button" class="sttab'+(i?'':' on')+'" data-p="'+i+'">'+esc(p.name||'حزمة')+'</button>'}).join('')+'</div>';
  h+=packs.map(function(p,i){
   var st=p.stickers||[];
   return '<div class="stgrid'+(i?'':' on')+'" data-g="'+i+'">'+(st.length?st.map(function(s){
    return '<button type="button" class="stcell" data-sp="'+esc(s.path)+'"><img alt="" data-src="'+esc(s.path)+'"></button>';
   }).join(''):'<div class="hd2">الحزمة فاضية. ضيف ملصقات من الإعدادات.</div>')+'</div>';
  }).join('');
  h+='</div>';
  sheet(h);
  var body=$('shBody');
  [].forEach.call(body.querySelectorAll('img[data-src]'),function(im){
   var p=im.getAttribute('data-src');
   srcFor(p).then(function(u){im.src=u}).catch(function(){});
  });
  [].forEach.call(body.querySelectorAll('.sttab'),function(t){
   t.onclick=function(){
    var i=t.getAttribute('data-p');
    [].forEach.call(body.querySelectorAll('.sttab'),function(x){x.classList.toggle('on',x===t)});
    [].forEach.call(body.querySelectorAll('.stgrid'),function(g){g.classList.toggle('on',g.getAttribute('data-g')===i)});
   };
  });
  [].forEach.call(body.querySelectorAll('.stcell'),function(b){
   b.onclick=function(){sendSticker(b.getAttribute('data-sp'))};
  });
 }).catch(function(){toast('مش قادر')});
}
function sendSticker(path){
 if(!W.peer||!path)return;
 closeSheet();
 var fake={id:'s'+Date.now(),body:'',at:new Date().toISOString(),from_me:true,pending:true,kind:'sticker',mpath:path,msize:0,mdur:null};
 var node=bubble(fake);$('msgs').appendChild(node);scrollBottom(true);
 var im=node.querySelector('img[data-src]');
 if(im)srcFor(path).then(function(u){im.src=u}).catch(function(){});
 var rpc=W.peer.gid?GA.rpc('c_gsend_media',{p_gid:W.peer.gid,p_kind:'sticker',p_path:path,p_mime:'image/png',p_size:0,p_dur:null,p_body:'',p_reply:MSG.reply?MSG.reply.id:null})
                 :GA.rpc('c_send_media',{p_to:W.peer.id,p_kind:'sticker',p_path:path,p_mime:'image/png',p_size:0,p_dur:null,p_body:'',p_reply:MSG.reply?MSG.reply.id:null});
 rpc.then(function(){setReply(null);node.remove();return loadMsgs(true)})
  .then(function(){loadThreads();loadGroups()})
  .catch(function(){node.remove();toast('مش قادر أبعت الملصق')});
}
window.stickerPanel=stickerPanel;

$('bAttach').onclick=function(){attachSheet()};
function attachSheet(){
 sheet('<div class="hd">إرفاق</div>'
  +sheetItem('cam','كاميرا')+sheetItem('doc','صورة أو ملف')+'<div class="it" data-ic="smile" data-k="stick">'+ic('smile')+'<span>ملصق</span></div>'+sheetItem('chart','استطلاع')+sheetItem('cal','مناسبة')+sheetItem('loc','موقع')
  +'<div class="it" data-ic="user" data-k="contact">'+ic('user')+'<span>جهة اتصال</span></div>');
 bindSheetItems($('shBody'),function(k){
  if(k==='cam')pickFile('image/*','environment');
  else if(k==='stick')stickerPanel();
  else if(k==='doc')pickFile('');
  else if(k==='chart')pollComposer();
  else if(k==='cal')eventComposer();
  else if(k==='loc')sendLocation();
  else if(k==='contact')contactPicker();
 });
}
function pickFile(accept,cam){
 var inp=document.createElement('input');
 inp.type='file';if(accept)inp.accept=accept;
 if(cam)inp.setAttribute('capture',cam);
 inp.onchange=function(){
  var f=inp.files&&inp.files[0];if(!f)return;
  if(/^image\//i.test(f.type))compressImage(f,1600).then(function(g){photoPreview(g)});
  else if(/^video\//i.test(f.type))sendMedia(f,'video');
  else sendMedia(f,'file');
 };
 inp.click();
}
function photoPreview(file){
 var url=URL.createObjectURL(file);
 overlay('إرسال صورة','<div class="sh"><div class="pvwrap"><img id="pvimg" src="'+url+'" alt=""></div>'
  +'<input id="pvc" placeholder="تعليق على الصورة (اختياري)">'
  +'<div class="btn" id="pvs">إرسال</div></div>');
 $('pvs').onclick=function(){
  var c=$('pvc').value.trim();
  closeOverlay();
  sendMedia(file,'img',null,c);
 };
}
function sendMedia(file,kind,dur,caption){
 if(!W.peer)return;
 var path=newPath(file);
 var fake={id:'p'+Date.now(),body:caption||'',at:new Date().toISOString(),from_me:true,pending:true,kind:kind,mpath:'',msize:file.size,mdur:dur||null,localUrl:URL.createObjectURL(file)};
 var node=bubble(fake);
 var im=node.querySelector('img[data-src]');
 if(im)im.src=fake.localUrl;
 var pr=document.createElement('span');pr.className='prog';
 pr.innerHTML='<span class="pring"></span><span class="ptxt">0%</span>';
 node.appendChild(pr);
 $('msgs').appendChild(node);scrollBottom(true);
 upload(file,path,function(pct){var t=pr.querySelector('.ptxt');if(t)t.textContent=pct+'%'})
 .then(function(){
  var rpc=W.peer.gid?GA.rpc('c_gsend_media',{p_gid:W.peer.gid,p_kind:kind,p_path:path,p_mime:file.type||'',p_size:file.size,p_dur:dur||null,p_body:caption||'',p_reply:MSG.reply?MSG.reply.id:null})
                  :GA.rpc('c_send_media',{p_to:W.peer.id,p_kind:kind,p_path:path,p_mime:file.type||'',p_size:file.size,p_dur:dur||null,p_body:caption||'',p_reply:MSG.reply?MSG.reply.id:null});
  return rpc;
 })
 .then(function(){setReply(null);node.remove();return loadMsgs(true)})
 .then(function(){loadThreads();loadGroups()})
 .catch(function(){pr.remove();node.classList.add('pend');
  var f=document.createElement('span');f.className='pfail';f.innerHTML='<span>فشل الإرسال</span>';
  var b=document.createElement('button');b.textContent='إعادة';b.onclick=function(){node.remove();sendMedia(file,kind,dur,caption)};
  f.appendChild(b);node.appendChild(f);
 });
}
function sendLocation(){
 if(!navigator.geolocation){toast('المتصفح مش بيدعم الموقع');return}
 toast('بجيب موقعك...');
 navigator.geolocation.getCurrentPosition(function(pos){
  var b=pos.coords.latitude.toFixed(5)+','+pos.coords.longitude.toFixed(5);
  var f=new File([b],'loc.txt',{type:'text/plain'});
  sendMedia(f,'loc',null,b);
 },function(){toast('مش قادر أجيب موقعك')},{enableHighAccuracy:true,timeout:12000});
}
function contactPicker(){
 GA.rpc('c_people').then(function(rows){
  var h='<div class="hd">اختار جهة اتصال</div>';
  (rows||[]).forEach(function(p){h+='<div class="it" data-ic="user" data-k="'+esc(p.phone)+'">'+ic('user')+'<span>'+esc(p.name)+' · '+esc(ph(p.phone))+'</span></div>'});
  sheet(h);
  bindSheetItems($('shBody'),function(k){
   var row=(rows||[]).filter(function(p){return p.phone===k})[0]||{};
   var f=new File([String(row.name||'')+'\n'+ph(k)],'contact.txt',{type:'text/plain'});
   sendMedia(f,'contact',null,String(row.name||'')+'\n'+ph(k));
  });
 });
}
function pollComposer(){
 sheet('<div class="hd">استطلاع</div><input id="pq" placeholder="السؤال">'
  +'<input id="po1" placeholder="اختيار 1"><input id="po2" placeholder="اختيار 2">'
  +'<div class="row2"><span>اختيار أكتر من إجابة</span><div class="sw" id="pm"></div></div>'
  +'<div class="btn" id="pok">إرسال الاستطلاع</div>');
 $('pm').onclick=function(){this.classList.toggle('on')};
 $('pok').onclick=function(){
  var q=$('pq').value.trim(),o=[$('po1').value.trim(),$('po2').value.trim()].filter(Boolean);
  if(!q||o.length<2){toast('اكتب سؤال واختيارين على الأقل');return}
  closeSheet();
  var body='\u0001POLL:'+JSON.stringify({q:q,o:o,m:$('pm').classList.contains('on')});
  sendSpecial(body);
 };
}
function eventComposer(){
 var now=new Date();now.setMinutes(0,0,0);now.setHours(now.getHours()+1);
 var val=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0')+'T'+String(now.getHours()).padStart(2,'0')+':00';
 sheet('<div class="hd">مناسبة</div><input id="et" placeholder="اسم المناسبة">'
  +'<input id="ep" placeholder="المكان">'
  +'<input id="ew" type="datetime-local" value="'+val+'">'
  +'<div class="btn" id="eok">إرسال المناسبة</div>');
 $('eok').onclick=function(){
  var t=$('et').value.trim(),w=$('ew').value;
  if(!t||!w){toast('اكتب اسم المناسبة واختار الوقت');return}
  closeSheet();
  sendSpecial('\u0001EVENT:'+JSON.stringify({t:t,at:w,pl:$('ep').value.trim()}));
 };
}
function sendSpecial(body){
 if(!W.peer)return;
 var rp=MSG.reply;setReply(null);
 var fake={id:'p'+Date.now(),body:body,at:new Date().toISOString(),from_me:true,pending:true,kind:'msg'};
 var node=bubble(fake);$('msgs').appendChild(node);scrollBottom(true);
 GA.rpc(W.peer.gid?'c_gsend':'c_send',W.peer.gid?{p_gid:W.peer.gid,p_body:body,p_reply:rp?rp.id:null}:{p_to:W.peer.id,p_body:body,p_reply:rp?rp.id:null})
  .then(function(){node.remove();return loadMsgs(true)}).catch(function(){toast('مش قادر أبعت')});
}

/* ---------- message menu ---------- */
function msgMenu(m){
 var h='<div class="hd">الرسالة</div>';
 h+='<div class="it" data-ic="reply" data-k="reply">'+ic('reply')+'<span>رد</span></div>';
 h+='<div class="it" data-ic="copy" data-k="copy">'+ic('copy')+'<span>نسخ</span></div>';
 h+='<div class="it" data-ic="fwd" data-k="fwd">'+ic('fwd')+'<span>تحويل</span></div>';
 h+='<div class="it" data-ic="star" data-k="star">'+ic('star')+'<span>'+(m.starred?'شيل النجمة':'نجمة')+'</span></div>';
 h+='<div class="it" data-ic="pin" data-k="pin">'+ic('pin')+'<span>تثبيت</span></div>';
 if(m.from_me&&!m.deleted&&(m.kind||'msg')==='msg'&&(Date.now()-new Date(m.at).getTime())<15*60*1000)
  h+='<div class="it" data-ic="edit" data-k="edit">'+ic('edit')+'<span>تعديل</span></div>';
 h+='<div class="it" data-ic="info" data-k="info">'+ic('info')+'<span>معلومات الرسالة</span></div>';
 if(m.from_me)h+='<div class="it red" data-ic="trash" data-k="delall">'+ic('trash')+'<span>حذف للجميع</span></div>';
 h+='<div class="it red" data-ic="trash" data-k="delme">'+ic('trash')+'<span>حذف عندي</span></div>';
 sheet(h);
 bindSheetItems($('shBody'),function(k){
  if(k==='reply')setReply(m);
  else if(k==='copy')copyText(previewOf(m.body,m.kind));
  else if(k==='fwd')forwardPicker(m);
  else if(k==='star')GA.rpc('c_star',{p_id:m.id,p_on:!m.starred}).then(function(){m.starred=!m.starred;updateMsg(m);toast(m.starred?'اتحطت نجمة':'اتشالت النجمة')}).catch(function(){toast('مش قادر')});
  else if(k==='pin')GA.rpc('c_pin',{p_id:m.id}).then(function(){toast('اتثبتت');loadPin()}).catch(function(){toast('مش قادر')});
  else if(k==='edit')editMsg(m);
  else if(k==='info')msgInfo(m);
  else if(k==='delall')GA.rpc('c_msg_del',{p_id:m.id,p_all:true}).then(function(){return loadMsgs(true)}).catch(function(){toast('مش قادر أحذف')});
  else if(k==='delme')GA.rpc('c_msg_del',{p_id:m.id,p_all:false}).then(function(){return loadMsgs(true)}).catch(function(){toast('مش قادر أحذف')});
 });
}

/* ---------- edit message ---------- */
function editMsg(m){
 if(!m)return;
 overlay('تعديل الرسالة','<div class="sh"><textarea id="edtx" rows="4">'+esc(m.body||'')+'</textarea>'
  +'<div class="hd2" style="padding:6px 12px">التعديل متاح 15 دقيقة من الإرسال</div>'
  +'<div class="btn" id="edok">حفظ</div></div>');
 var t=$('edtx');try{t.focus();t.setSelectionRange(t.value.length,t.value.length)}catch(e){}
 $('edok').onclick=function(){
  var v=($('edtx').value||'').trim();
  if(!v)return toast('اكتب حاجة');
  if(v===(m.body||''))return closeOverlay();
  GA.rpc('c_msg_edit',{p_id:m.id,p_body:v}).then(function(){
   closeOverlay();toast('اتعدلت');return loadMsgs(true);
  }).catch(function(e){
   var s=String((e&&e.message)||e||'');
   toast(/too late/i.test(s)?'فات الوقت المسموح للتعديل':(/deleted/i.test(s)?'الرسالة محذوفة':'مش قادر أعدل'));
  });
 };
}
window.editMsg=editMsg;

function msgInfo(m){
 GA.rpc('c_info',{p_id:m.id}).then(function(r){
  var i=(r&&r[0])||{};
  overlay('معلومات الرسالة','<div class="sh"><div class="ir"><span>اتبعتت</span><b>'+esc(hhmm(i.sent_at||m.at))+'</b></div>'
   +'<div class="ir"><span>وصلت</span><b>'+esc(i.delivered_at?hhmm(i.delivered_at):'—')+'</b></div>'
   +'<div class="ir"><span>اتقرت</span><b>'+esc(i.seen_at?hhmm(i.seen_at):'—')+'</b></div></div>');
 });
}
function forwardPicker(m){
 GA.rpc('c_people').then(function(rows){
  var h='<div class="hd">تحويل إلى</div>';
  (rows||[]).forEach(function(p){h+='<div class="it" data-ic="user" data-k="'+esc(p.id)+'">'+ic('user')+'<span>'+esc(p.name)+'</span></div>'});
  sheet(h);
  bindSheetItems($('shBody'),function(k){
   GA.rpc('c_forward',{p_id:m.id,p_to:k}).then(function(){toast('اتحولت');loadThreads()}).catch(function(){toast('مش قادر أحول')});
  });
 });
}

/* ---------- chat labels ---------- */
var LCOL={blue:'#3b82f6',green:'#22c55e',amber:'#f59e0b',red:'#ef4444',purple:'#a855f7',teal:'#14b8a6'};
function loadLabels(){
 return GA.rpc('c_label_list').then(function(rows){W.labels=Array.isArray(rows)?rows:[];return W.labels}).catch(function(){W.labels=[];return []});
}
function labelsFor(p){
 if(!p)return [];
 var key=p.gid?'g:'+p.gid:'d:'+p.id;
 return (W.labels||[]).filter(function(l){return (l.gid?'g:'+l.gid:'d:'+l.peer)===key});
}
function labelsSheet(){
 var p=W.peer;if(!p)return;
 loadLabels().then(function(){
  var mine=labelsFor(p);
  var h='<div class="hd">تسميات المحادثة</div>';
  if(mine.length)h+='<div class="lchips">'+mine.map(function(l){
   return '<span class="lchip" style="background:'+(LCOL[l.color]||LCOL.blue)+'22;color:'+(LCOL[l.color]||LCOL.blue)+';border-color:'+(LCOL[l.color]||LCOL.blue)+'55">'+esc(l.name)+'</span>';
  }).join('')+'</div>';
  else h+='<div class="hd2" style="padding:4px 12px 10px">مفيش تسميات على المحادثة دي</div>';
  h+='<div class="srch"><input id="lname" placeholder="اسم تسمية جديدة"></div>'
   +'<div class="bgrow">'+Object.keys(LCOL).map(function(k){
     return '<button type="button" class="bgsw lcol'+(k==='blue'?' on':'')+'" data-c="'+k+'" style="background:'+LCOL[k]+'"></button>';
   }).join('')+'</div>'
   +'<div class="btn" id="ladd">إضافة تسمية</div>';
  if(mine.length)h+='<div class="hd" style="margin-top:6px">شيل تسمية</div>'+mine.map(function(l){
   return '<div class="it red" data-rm="'+l.id+'">'+ic('trash')+'<span>'+esc(l.name)+'</span></div>';
  }).join('');
  sheet(h);
  var col='blue';
  [].forEach.call($('shBody').querySelectorAll('.lcol'),function(b){
   b.onclick=function(){
    col=b.getAttribute('data-c');
    [].forEach.call($('shBody').querySelectorAll('.lcol'),function(x){x.classList.toggle('on',x===b)});
   };
  });
  $('ladd').onclick=function(){
   var nm=($('lname').value||'').trim();
   if(!nm)return toast('اكتب اسم التسمية');
   GA.rpc('c_label_add',{p_name:nm,p_color:col,p_peer:p.gid?null:p.id,p_gid:p.gid||null}).then(function(){
    closeSheet();toast('اتضافت');loadLabels().then(function(){renderList()});
   }).catch(function(){toast('مش قادر')});
  };
  [].forEach.call($('shBody').querySelectorAll('[data-rm]'),function(el){
   el.onclick=function(){
    GA.rpc('c_label_remove',{p_id:Number(el.getAttribute('data-rm'))}).then(function(){
     closeSheet();toast('اتشالت');loadLabels().then(function(){renderList()});
    }).catch(function(){toast('مش قادر')});
   };
  });
 });
}
window.labelsSheet=labelsSheet;


/* ---------- report a chat ---------- */
function reportSheet(){
 var p=W.peer;if(!p)return;
 var reasons=['إزعاج أو رسايل مزعجة','محتوى غير مناسب','انتحال شخصية','حساب مزيف','حاجة تانية'];
 var h='<div class="hd">إبلاغ عن '+esc(p.name||'')+'</div>'
  +'<div class="hd2" style="padding:2px 12px 10px">الإبلاغ بيوصل للإدارة وبيتراجع. مش بيبلّغ الطرف التاني.</div>'
  +reasons.map(function(r,i){return '<div class="it" data-r="'+i+'">'+ic('info')+'<span>'+esc(r)+'</span></div>'}).join('');
 sheet(h);
 [].forEach.call($('shBody').querySelectorAll('[data-r]'),function(el){
  el.onclick=function(){
   var r=reasons[Number(el.getAttribute('data-r'))];
   closeSheet();
   GA.rpc('c_report',{p_uid:p.id,p_reason:r}).then(function(){toast('اتبلغت الإدارة')}).catch(function(){toast('مش قادر')});
  };
 });
}
window.reportSheet=reportSheet;

function chatMenu(){
 var p=W.peer;
 var h='<div class="hd">'+esc(p.name||'')+'</div>';
 h+='<div class="it" data-ic="user" data-k="info">'+ic('user')+'<span>معلومات المحادثة</span></div>';
 h+='<div class="it" data-ic="search" data-k="search">'+ic('search')+'<span>بحث في المحادثة</span></div>';
 h+='<div class="it" data-ic="star" data-k="labels">'+ic('star')+'<span>التسميات</span></div>';
 h+='<div class="it" data-ic="bell" data-k="mute">'+ic('bell')+'<span>كتم</span></div>';
 h+='<div class="it" data-ic="block" data-k="block">'+ic('block')+'<span>حجب</span></div>';
 h+='<div class="it" data-ic="in" data-k="arch">'+ic('in')+'<span>أرشفة المحادثة</span></div>';
 if(!p.gid)h+='<div class="it red" data-ic="block" data-k="report">'+ic('block')+'<span>إبلاغ</span></div>';
 h+='<div class="it red" data-ic="trash" data-k="clear">'+ic('trash')+'<span>مسح المحادثة</span></div>';
 sheet(h);
 bindSheetItems($('shBody'),function(k){
  if(k==='search')searchInChat();
  else if(k==='info')chatInfo();
  else if(k==='labels')labelsSheet();
  else if(k==='mute')GA.rpc('c_thread_set',{p_with:p.id,p_muted:true}).then(function(){toast('اتكتمت')}).catch(function(){toast('مش قادر')});
  else if(k==='block')GA.rpc('c_block',{p_uid:p.id,p_on:true}).then(function(){toast('اتحجب')}).catch(function(){toast('مش قادر')});
  else if(k==='report')reportSheet();
  else if(k==='clear')clearChat();
  else if(k==='arch')archSet('d:'+p.id,true);
 });
}
function clearChat(){
 var p=W.peer;if(!p)return;
 sheet('<div class="hd">مسح المحادثة</div><div class="hd2">هتتشال الرسايل من عندك انت بس، ومش هتتشال من عند الطرف التاني.</div>'
  +'<div class="it red" data-k="yes">'+ic('trash')+'<span>امسح</span></div>');
 bindSheetItems($('shBody'),function(k){
  if(k!=='yes')return;
  var ids=Object.keys(MSG.map).filter(function(x){return isFinite(Number(x))});
  var i=0;
  function step(){
   if(i>=ids.length){toast('اتمسحت');loadMsgs(true);return}
   var id=ids[i++];
   GA.rpc('c_msg_del',{p_id:Number(id),p_all:false}).then(step).catch(step);
  }
  step();
 });
}
function chatInfo(){
 GA.rpc('c_lastseen',{p_with:W.peer.id}).then(function(t){
  var all=Object.keys(MSG.map).map(function(k){return MSG.map[k]});
  var imgs=all.filter(function(m){return m.kind==='img'&&m.mpath&&!m.deleted});
  var files=all.filter(function(m){return (m.kind==='file'||m.kind==='video')&&m.mpath&&!m.deleted});
  var h='<div class="sh"><div class="ir"><span>آخر ظهور</span><b>'+esc(t?daylbl(t)+' '+hhmm(t):'—')+'</b></div>';
  if(imgs.length){
   h+='<div class="hd">الصور ('+imgs.length+')</div><div class="gal">';
   imgs.slice(-30).reverse().forEach(function(m){
    h+='<div class="gcell" data-g="'+esc(m.mpath)+'"><img alt="" data-src="'+esc(m.mpath)+'"></div>';
   });
   h+='</div>';
  }
  if(files.length){
   h+='<div class="hd">الملفات ('+files.length+')</div>';
   files.slice(-12).reverse().forEach(function(m){
    h+='<div class="ir"><span>'+esc(previewOf(m.body,m.kind))+'</span><b>'+esc(fmtSize(m.msize))+'</b></div>';
   });
  }
  if(!imgs.length&&!files.length)h+='<div class="hd2">مفيش وسايط في المحادثة دي لسه</div>';
  h+='</div>';
  overlay('معلومات المحادثة',h);
  [].forEach.call($('ovBody').querySelectorAll('img[data-src]'),function(im){
   var p=im.getAttribute('data-src');
   srcFor(p).then(function(u){im.src=u}).catch(function(){});
  });
  [].forEach.call($('ovBody').querySelectorAll('[data-g]'),function(c){
   c.onclick=function(){openLb(c.getAttribute('data-g'))};
  });
 });
}
function searchInChat(){
 sheet('<div class="hd">بحث في المحادثة</div><input id="sq" placeholder="اكتب كلمة"><div id="sr"></div>');
 $('sq').oninput=function(){
  var q=this.value.trim();if(q.length<2){$('sr').innerHTML='';return}
  GA.rpc('c_search',{p_with:W.peer.gid?('g:'+W.peer.gid):W.peer.id,p_q:q}).then(function(rows){
   var h='';(rows||[]).forEach(function(r){h+='<div class="it" data-jump2="'+r.id+'"><span>'+esc(previewOf(r.body,r.kind))+'</span></div>'});
   $('sr').innerHTML=h||'<div class="hd2">مفيش نتايج</div>';
   [].forEach.call($('sr').querySelectorAll('[data-jump2]'),function(el){el.onclick=function(){closeSheet();jumpTo(Number(el.getAttribute('data-jump2')))}});
  }).catch(function(){});
 };
}

/* ---------- pinned ---------- */
function loadPin(){
 if(!W.peer||W.peer.gid){$('pinbar').classList.add('hide');return}
 GA.rpc('c_pin_get',{p_with:W.peer.id}).then(function(r){
  var p=(r&&r[0]);
  if(!p||!p.id){$('pinbar').classList.add('hide');return}
  $('pinbar').innerHTML='<span style="color:var(--accent);display:flex">'+ic('pin')+'</span><div class="pb"><b>مثبتة</b>'+esc(previewOf(p.body,p.kind))+'</div><button id="pun">'+ic('close')+'</button>';
  $('pinbar').classList.remove('hide');
  $('pinbar').onclick=function(e){if(e.target.closest('#pun'))return;jumpTo(p.id)};
  $('pun').onclick=function(e){e.stopPropagation();GA.rpc('c_unpin',{p_with:W.peer.id}).then(function(){loadPin()}).catch(function(){})};
 }).catch(function(){});
}

/* ---------- recording ---------- */
var RECV={mr:null,ch:null,t0:0,timer:0,raf:0,ac:null,an:null,lv:[],cancel:false,stream:null};
function startRec(){
 if(!W.peer)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('المتصفح مش بيدعم التسجيل');return}
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
  RECV.stream=st;RECV.cancel=false;RECV.lv=[];RECV.t0=Date.now();
  var mime='audio/webm';
  var types=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'];
  for(var i=0;i<types.length;i++){if(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(types[i])){mime=types[i];break}}
  RECV.mr=new MediaRecorder(st,{mimeType:mime});
  RECV.chunks=[];
  RECV.mr.ondataavailable=function(e){if(e.data&&e.data.size)RECV.chunks.push(e.data)};
  RECV.mr.start();
  recUI(true);tickRec();recViz(st);
 }).catch(function(e){
  var n=String((e&&e.name)||'');
  toast(n==='NotAllowedError'?'لازم تسمح للمتصفح بالمايك':(n==='NotFoundError'?'مفيش مايك متاح':'مش قادر أبدأ التسجيل'));
 });
}
function recUI(on){
 $('recbar').classList.toggle('hide',!on);
 $('comp').classList.toggle('hide',on);
 if(on){
  $('recbar').innerHTML='<span class="rdot"></span><span class="rt">0:00</span><canvas id="recwave"></canvas>'
   +'<button id="recx">'+ic('trash')+'</button><button id="recsend">'+ic('send')+'</button>';
  $('recx').onclick=function(){stopRec(false)};
  $('recsend').onclick=function(){stopRec(true)};
 }
}
function tickRec(){
 RECV.timer=setInterval(function(){
  var s=Math.floor((Date.now()-RECV.t0)/1000);
  var e=$('recbar').querySelector('.rt');if(e)e.textContent=fmtDur(s);
  if(s>=900)stopRec(true);
 },250);
 recDrawLoop();
}
function recDrawLoop(){
 var cv=$('recwave');if(!cv)return;
 var cx=cv.getContext('2d');var dpr=window.devicePixelRatio||1,w=cv.clientWidth||200,h=cv.clientHeight||34;
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);
 var lv=RECV.lv,n=42,bw=Math.max(2,Math.min(4,(w/n)-1.6)),gap=(w-bw*n)/Math.max(1,n-1);
 cx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--accent2').trim()||'#25d366';
 for(var i=0;i<lv.length;i++){var bh=Math.max(2,lv[i]*h),x=i*(bw+gap),y=(h-bh)/2;
  cx.globalAlpha=0.3+0.7*(i/Math.max(1,lv.length-1));cx.fillRect(x,y,bw,bh)}
 cx.globalAlpha=1;
 RECV.raf=requestAnimationFrame(recDrawLoop);
}
function recViz(st){
 try{
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  RECV.ac=new AC();
  var src=RECV.ac.createMediaStreamSource(st);
  RECV.an=RECV.ac.createAnalyser();RECV.an.fftSize=512;
  src.connect(RECV.an);
  var buf=new Uint8Array(RECV.an.frequencyBinCount);
  RECV.iv=setInterval(function(){
   if(!RECV.an)return;
   RECV.an.getByteFrequencyData(buf);
   var v=0;for(var i=0;i<buf.length;i++)v+=buf[i];
   v=(v/buf.length)/140;if(v>1)v=1;if(v<0.04)v=0.04;
   RECV.lv.push(v);if(RECV.lv.length>42)RECV.lv.shift();
  },80);
 }catch(e){}
}
function stopRec(send){
 if(RECV.timer){clearInterval(RECV.timer);RECV.timer=0}
 if(RECV.iv){clearInterval(RECV.iv);RECV.iv=0}
 if(RECV.raf){cancelAnimationFrame(RECV.raf);RECV.raf=0}
 var dur=Math.max(1,Math.round((Date.now()-RECV.t0)/1000));
 var mr=RECV.mr;RECV.mr=null;
 recUI(false);
 function done(){
  try{if(RECV.ac)RECV.ac.close()}catch(e){}
  RECV.ac=null;RECV.an=null;
  if(RECV.stream)RECV.stream.getTracks().forEach(function(t){t.stop()});
  RECV.stream=null;
 }
 if(!mr||!send){if(mr&&mr.state!=='inactive')try{mr.stop()}catch(e){};done();return}
 mr.onstop=function(){
  var blob=new Blob(RECV.chunks||[],{type:mr.mimeType||'audio/webm'});
  done();
  if(blob.size<800){toast('التسجيل قصير أوي');return}
  var ext=/mp4/.test(mr.mimeType||'')?'m4a':(/ogg/.test(mr.mimeType||'')?'ogg':'webm');
  var f=new File([blob],'voice.'+ext,{type:blob.type||'audio/webm'});
  sendMedia(f,'voice',dur);
 };
 try{mr.stop()}catch(e){done()}
}

/* ---------- typing indicator helper (app has none; keep silent) ---------- */
paintSend();
