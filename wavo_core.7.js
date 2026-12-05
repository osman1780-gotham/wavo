/* Wavo web 2.0 - core: utils, icons, media, upload, realtime, sheets, router */
var $=function(i){return document.getElementById(i)};
var W={me:null,peer:null,tab:'chats',threads:[],groups:[],updates:[],people:[],rt:null,rtCh:null,rtOK:false,lastId:0,gLastId:0,cfg:null,assist:null,timers:{}};

/* ---------- icons (vector only, never emoji) ---------- */
var IC={
 back:'<polyline points="9 18 15 12 9 6"/>',
 close:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
 search:'<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.7" y2="16.7"/>',
 plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
 more:'<circle cx="12" cy="5" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.7" fill="currentColor" stroke="none"/>',
 attach:'<path d="M21.4 11.05 12.25 20.2a5.5 5.5 0 0 1-7.78-7.78l9.19-9.19a3.5 3.5 0 0 1 4.95 4.95l-9.2 9.19a1.5 1.5 0 0 1-2.12-2.12l8.49-8.48"/>',
 mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
 send:'<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2" fill="currentColor" stroke="none"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><line x1="9" y1="9.5" x2="9" y2="9.6"/><line x1="15" y1="9.5" x2="15" y2="9.6"/>',
 tick:'<polyline points="20 6 9 17 4 12"/>',
 ticks:'<polyline points="17 6 7 16 3 12"/><polyline points="22 7 13 16 11 14"/>',
 clock:'<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
 play:'<polygon points="7 4 20 12 7 20 7 4" fill="currentColor" stroke="none"/>',
 pause:'<rect x="7" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
 file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
 trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
 reply:'<path d="M15 14l5-5-5-5"/><path d="M4 20v-5a4 4 0 0 1 4-4h12"/>',
 fwd:'<path d="M9 14 4 9l5-5"/><path d="M20 20v-5a4 4 0 0 0-4-4H4"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 info:'<circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12" y2="8"/>',
 star:'<polygon points="12 3 15 9.5 22 10.3 17 15 18.3 22 12 18.5 5.7 22 7 15 2 10.3 9 9.5"/>',
 pin:'<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14l-2-6V4H7v7l-2 6z"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/>',
 video:'<rect x="2" y="6" width="14" height="12" rx="2"/><polygon points="22 8 16 12 22 16 22 8"/>',
 block:'<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>',
 bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
 pin2:'<path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l2 4.2H7z"/>',
 cam:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
 doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>',
 loc:'<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
 chart:'<line x1="6" y1="20" x2="6" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="14"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
 check:'<polyline points="20 6 9 17 4 12"/>',
 eye:'<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
};
function ic(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||'')+'</svg>'}

/* ---------- small utils ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ini(s){s=String(s||'').trim();return s?s.charAt(0).toUpperCase():'؟'}
function nph(s){var x=String(s||'').replace(/[^0-9]/g,'');if(!x)return '';if(x.slice(0,2)==='00')x=x.slice(2);if(x.length===11&&x.charAt(0)==='0')x='20'+x.slice(1);if(x.length===10&&x.charAt(0)==='1')x='20'+x;return x}
function ph(p){return p?('+'+p):''}
function hhmm(t){try{var d=new Date(t),p=function(n){return n<10?'0'+n:''+n};return p(d.getHours())+':'+p(d.getMinutes())}catch(e){return ''}}
function fmtDur(s){s=Math.max(0,Math.round(s||0));var m=Math.floor(s/60),r=s%60;return m+':'+(r<10?'0'+r:r)}
function fmtSize(b){b=Number(b||0);if(b<1024)return b+' B';if(b<1048576)return (b/1024).toFixed(0)+' KB';return (b/1048576).toFixed(1)+' MB'}
function daylbl(t){try{var d=new Date(t),n=new Date();if(d.toDateString()===n.toDateString())return hhmm(t);
 var y=new Date(n.getTime()-864e5);if(d.toDateString()===y.toDateString())return 'امبارح';
 return d.getDate()+'/'+(d.getMonth()+1)}catch(e){return ''}}
function dayName(t){try{var d=new Date(t),n=new Date(),ms=864e5;
 if(d.toDateString()===n.toDateString())return 'النهاردة';
 if(d.toDateString()===new Date(n.getTime()-ms).toDateString())return 'امبارح';
 var diff=Math.floor((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/ms);
 if(diff>0&&diff<7)return ['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'][d.getDay()];
 return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()}catch(e){return ''}}
function toast(t){var e=$('toast');e.textContent=t||'';e.classList.add('on');clearTimeout(W.timers.toast);W.timers.toast=setTimeout(function(){e.classList.remove('on')},2100)}
function scrollBottom(smooth){var m=$('msgs');if(!m)return;if(smooth&&m.scrollTo)m.scrollTo({top:m.scrollHeight,behavior:'smooth'});else m.scrollTop=m.scrollHeight}
function show(id){['boot','auth','pend','app'].forEach(function(x){var e=$(x);if(e)e.classList.toggle('hide',x!==id)})}
function say(t,ok){var e=$('err');if(!e)return;e.textContent=t||'';e.className=ok?'ok':''}
function copyText(t){try{navigator.clipboard.writeText(t);toast('اتنسخ')}catch(e){toast('مش قادر أنسخ')}}

/* ---------- media ---------- */
var MBUCKET='media';
function mediaURL(path){ if(!path)return ''; if(/^https?:/i.test(path))return path;
 if(/^[a-z0-9_-]+\//i.test(path)&&path.indexOf('/')>0&&path.split('/')[0].length>20)return GA.url+'/storage/v1/object/public/'+MBUCKET+'/'+path;
 return GA.url+'/storage/v1/object/public/'+MBUCKET+'/'+path; }
function authMediaURL(path){return GA.token().then(function(t){
 return fetch(GA.url+'/storage/v1/object/authenticated/'+MBUCKET+'/'+path,{headers:{apikey:GA.key,Authorization:'Bearer '+t}})
  .then(function(r){if(!r.ok)throw new Error('media'+r.status);return r.blob()})
  .then(function(b){return URL.createObjectURL(b)});
})}
/* resolve a media path to a usable src (public bucket first, signed fallback) */
var MSRC={};
function srcFor(path){
 if(!path)return Promise.reject(new Error('nopath'));
 if(MSRC[path])return MSRC[path];
 var p=mediaURL(path);
 MSRC[path]=new Promise(function(res,rej){
  var im=new Image();
  im.onload=function(){res(p)};
  im.onerror=function(){authMediaURL(path).then(res,rej)};
  im.src=p;
 });
 return MSRC[path];
}
function upload(file,path,onPct){
 return GA.token().then(function(t){
  return new Promise(function(res,rej){
   var x=new XMLHttpRequest();
   x.open('POST',GA.url+'/storage/v1/object/'+MBUCKET+'/'+path);
   x.setRequestHeader('apikey',GA.key);
   x.setRequestHeader('Authorization','Bearer '+t);
   x.setRequestHeader('Content-Type',file.type||'application/octet-stream');
   x.setRequestHeader('x-upsert','true');
   x.upload.onprogress=function(e){if(e.lengthComputable&&onPct)onPct(Math.min(99,Math.round(100*e.loaded/e.total)))};
   x.onload=function(){if(x.status>=200&&x.status<300)res(path);else rej(new Error('up'+x.status+' '+x.responseText.slice(0,120)))};
   x.onerror=function(){rej(new Error('upnet'))};
   x.send(file);
  });
 });
}
function newPath(file){
 var ext=(String(file.name||'').match(/\.[a-z0-9]+$/i)||[''])[0].toLowerCase();
 var rnd=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(String(Date.now())+Math.random().toString(16).slice(2));
 return W.me.id+'/'+rnd+ext;
}
function compressImage(file,max,qual){
 max=max||1600;
 return new Promise(function(res){
  if(!/^image\//i.test(file.type)||/gif/i.test(file.type))return res(file);
  var url=URL.createObjectURL(file),img=new Image();
  img.onload=function(){
   var w=img.width,h=img.height;
   if(w<=max&&h<=max&&file.size<420000){URL.revokeObjectURL(url);return res(file)}
   var sc=Math.min(1,max/Math.max(w,h));
   var c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);
   try{c.getContext('2d').drawImage(img,0,0,c.width,c.height)}catch(e){URL.revokeObjectURL(url);return res(file)}
   c.toBlob(function(b){URL.revokeObjectURL(url);if(!b)return res(file);
    res(new File([b],String(file.name||'image').replace(/\.[a-z0-9]+$/i,'')+'.jpg',{type:'image/jpeg'}));},'image/jpeg',qual||0.82);
  };
  img.onerror=function(){URL.revokeObjectURL(url);res(file)};
  img.src=url;
 });
}

/* ---------- sheet ---------- */
function sheet(html){$('shBody').innerHTML=html;$('sheet').classList.remove('hide');}
function closeSheet(){$('sheet').classList.add('hide');$('shBody').innerHTML=''}
$('sheet').onclick=function(e){if(e.target===$('sheet'))closeSheet()};
function sheetItem(icon,label,cls){return '<div class="it'+(cls?' '+cls:'')+'" data-ic="'+icon+'">'+ic(icon)+'<span>'+esc(label)+'</span></div>'}
function bindSheetItems(root,fn){
 [].forEach.call(root.querySelectorAll('.it[data-ic]'),function(el){
  el.onclick=function(){var k=el.getAttribute('data-k')||el.getAttribute('data-ic');closeSheet();fn(k,el)};
 });
}

/* ---------- overlay (full-screen sub screen) ---------- */
function overlay(title,html,onBack){
 $('ovTitle').textContent=title||'';
 $('ovBody').innerHTML=html||'';
 $('overlay').classList.remove('hide');
 $('ovBack').innerHTML=ic('back');
 $('ovBack').onclick=function(){closeOverlay();if(onBack)onBack()};
}
function closeOverlay(){$('overlay').classList.add('hide');$('ovBody').innerHTML=''}

/* ---------- lightbox ---------- */
var LB={open:false,pushed:false};
function openLb(pathOrUrl){
 var p=/^https?:/i.test(pathOrUrl)?Promise.resolve(pathOrUrl):srcFor(pathOrUrl);
 p.then(function(u){$('lbimg').src=u;$('lb').classList.remove('hide');LB.open=true;LB.pushed=false;
  try{history.pushState({lb:1},'');LB.pushed=true}catch(e){}
  $('lbClose').innerHTML=ic('close');$('lbDl').innerHTML=ic('out');
  $('lbDl').onclick=function(){var a=document.createElement('a');a.href=u;a.download='wavo.jpg';a.target='_blank';document.body.appendChild(a);a.click();a.remove()};
 }).catch(function(){toast('مش قادر أفتح الصورة')});
}
function closeLb(fromPop){if(!LB.open)return;LB.open=false;$('lb').classList.add('hide');$('lbimg').src='';if(!fromPop&&LB.pushed)HIST.stale++;LB.pushed=false}
$('lbClose').onclick=function(){closeLb(false)};

/* ---------- history ---------- */
var HIST={stale:0};
window.addEventListener('popstate',function(){
 if(LB.open){closeLb(true);return}
 if(HIST.stale>0){HIST.stale--;return}
 if(!$('overlay').classList.contains('hide')){closeOverlay();return}
 if(W.peer&&document.body.classList.contains('open')){closeChat();return}
});

/* ---------- realtime ---------- */
function rtStart(){
 if(!window.supabase||!window.supabase.createClient)return;
 if(!GA.get())return;
 try{
  if(!W.rt)W.rt=window.supabase.createClient(GA.url,GA.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{apikey:GA.key}}});
  GA.rpc('c_rt_key').then(function(k){
   if(!k)return;
   if(W.rtCh){try{W.rt.removeChannel(W.rtCh)}catch(e){}W.rtCh=null}
   W.rtOK=false;
   W.rtCh=W.rt.channel('chat:'+k)
    .on('broadcast',{event:'msg'},function(p){
     var r=(p&&p.payload)||{};if(!r.id)return;
     if(r.g){if(W.peer&&W.peer.gid===r.g){setTimeout(function(){loadMsgs(true)},150)}
      if(W.tab==='groups')loadGroups();return}
     if(r.r!==W.me.id&&r.s!==W.me.id)return;
     var incoming=(r.s!==W.me.id);
     if(incoming&&window.beep){
      var inOpen=(W.peer&&!W.peer.gid&&W.peer.id===r.s)||(W.peer&&W.peer.gid&&r.g===W.peer.gid);
      if(document.hidden||!inOpen)beep();
     }
     if(W.peer&&!W.peer.gid&&(r.s===W.peer.id||r.r===W.peer.id))setTimeout(function(){loadMsgs(true)},r.b?120:60);
     loadThreads();
    })
    .on('broadcast',{event:'typing'},function(p){
     var r=(p&&p.payload)||{};
     if(!r.s||!W.me||r.r!==W.me.id)return;
     if(!W.peer||W.peer.gid||W.peer.id!==r.s)return;
     if(window.showTyping)window.showTyping();
    })
    .subscribe(function(st){W.rtOK=(st==='SUBSCRIBED')});
  }).catch(function(){});
 }catch(e){}
}

/* ---------- auth glue ---------- */
function wsignup(phone,name,pw){return fetch(GA.url+'/rest/v1/rpc/w_signup',{method:'POST',headers:{apikey:GA.key,'Content-Type':'application/json'},body:JSON.stringify({p_phone:phone,p_name:name,p_pw:pw})})
 .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error((j&&j.message)||'signup failed');return true})})}
function setMode(m){
 W.mode=m;
 $('t1').className=m==='in'?'on':'';
 $('t2').className=m==='up'?'on':'';
 $('go').textContent=m==='in'?'دخول':'إنشاء الحساب';
 $('nm').classList.toggle('hide',m!=='up');
 $('pw').autocomplete=m==='in'?'current-password':'new-password';
 $('em').placeholder=m==='in'?'رقم الموبايل':'رقم الموبايل (مثال 01012345678)';
 $('em').autocomplete=m==='in'?'username':'tel';
 say('');
}
$('t1').onclick=function(){setMode('in')};
$('t2').onclick=function(){setMode('up')};
$('f').onsubmit=function(e){
 e.preventDefault();
 var p0=$('em').value.trim(),pw=$('pw').value,nm=$('nm').value.trim();
 if(!p0||!pw){say('اكتب رقم الموبايل والباسورد');return}
 if(W.mode==='up'&&nm.length<2){say('اكتب اسمك');return}
 $('go').disabled=true;say('');
 var pr;
 if(W.mode==='up')pr=wsignup(p0,nm,pw).then(function(){return GA.signIn(nph(p0)+'@phone.wavo',pw)});
 else pr=GA.signIn(nph(p0)+'@phone.wavo',pw);
/* ---------- two-step pin gate (after password, before the app) ---------- */
function showPinPrompt(next){
 var o=document.createElement('div');
 o.id='pingate';
 o.style.cssText='position:fixed;inset:0;background:#0b141a;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;direction:rtl';
 o.innerHTML='<div style="font-size:19px;font-weight:700;color:#e9edef">رمز الحماية</div>'
  +'<div style="font-size:13px;color:#8696a0;text-align:center">اكتب رمز الحماية بتاع حسابك</div>'
  +'<input id="pinp" type="password" inputmode="numeric" autocomplete="off" placeholder="••••" '
  +'style="width:180px;text-align:center;font-size:26px;letter-spacing:10px;background:#111b21;border:1px solid #2a3942;border-radius:12px;color:#e9edef;padding:12px">'
  +'<div id="pinerr" style="color:#ff8a80;font-size:13px;min-height:18px"></div>'
  +'<button id="pinok" type="button" style="background:#00a884;color:#fff;border:0;border-radius:24px;padding:13px 34px;font:inherit;font-size:16px;font-weight:700">دخول</button>'
  +'<button id="pinout" type="button" style="background:transparent;color:#8696a0;border:0;font:inherit;font-size:13px">تسجيل خروج</button>';
 document.body.appendChild(o);
 var inp=o.querySelector('#pinp'),er=o.querySelector('#pinerr'),btn=o.querySelector('#pinok');
 function submit(){
  var v=(inp.value||'').trim();
  if(!/^[0-9]{4,8}$/.test(v)){er.textContent='الرمز 4 لـ 8 أرقام';return}
  btn.disabled=true;er.textContent='';
  GA.rpc('c_pin_check',{p_pin:v}).then(function(ok){
   if(ok){try{sessionStorage.setItem('wavo_pin_ok','1')}catch(e){};o.remove();next()}
   else{btn.disabled=false;er.textContent='الرمز غلط';inp.value='';inp.focus()}
  }).catch(function(){btn.disabled=false;er.textContent='مش قادر أتحقق، جرّب تاني'});
 }
 btn.onclick=submit;
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();submit()}});
 o.querySelector('#pinout').onclick=function(){try{sessionStorage.removeItem('wavo_pin_ok')}catch(e){};GA.put(null);o.remove();show('auth')};
 setTimeout(function(){try{inp.focus()}catch(e){}},200);
}
function pinGate(next){
 var ok=false;
 try{ok=sessionStorage.getItem('wavo_pin_ok')==='1'}catch(e){}
 if(ok)return next();
 GA.rpc('c_settings').then(function(s){
  if(!s||!s.pin)return next();
  showPinPrompt(next);
 }).catch(function(){next()});
}
window.pinGate=pinGate;

 pr.then(function(){pinGate(boot)}).catch(function(x){
  var m=String((x&&x.message)||'');
  var msg=m==='phone exists'?'الرقم ده متسجل قبل كده، جرّب تدخل':
   (m==='invalid phone'?'اكتب رقم موبايل صحيح (مثال 01012345678)':
   (m==='weak password'?'الباسورد لازم 8 حروف على الأقل':
   (m==='invalid name'?'اكتب اسمك':
   (/invalid_credentials|الإيميل/i.test(m)?'الرقم أو الباسورد غلط':(m||'حصل خطأ')))));
  say(msg);$('go').disabled=false;
 });
};
$('pr').onclick=function(){boot()};

/* ---------- boot ---------- */
function boot(){
 if(!GA.get()){show('auth');return}
 show('boot');
 var tries=0;
 function attempt(){
  GA.rpc('c_me').then(function(r){
   var me=r&&r[0];
   if(!me){GA.put(null);show('auth');return}
   if(me.banned){$('pt').textContent='حسابك موقوف';$('pd').textContent='الحساب ده اتوقف من الإدارة. لو ده غلط كلم الإدارة.';show('pend');return}
   if(!me.approved){$('pt').textContent='حسابك مستني موافقة الإدارة';$('pd').textContent='لما الإدارة توافق على حسابك هتقدر تدخل وتتكلم مع الناس. اضغط تحديث بعد شوية.';show('pend');return}
   W.me=me;enter();
  }).catch(function(e){
   var m=String((e&&e.message)||'');
   if(m==='noauth'){GA.put(null);show('auth');return}
   if(tries<2){tries++;setTimeout(attempt,1200);return}
   $('pt').textContent='مش قادر أوصل للسيرفر';
   $('pd').textContent='النت فصل أو السيرفر مش بيرد. حسابك لسه محفوظ، اضغط تحديث ولما النت يرجع هتدخل عادي.';
   show('pend');
  });
 }
 attempt();
}
function enter(){
 show('app');
 document.title='Wavo';
 loadThreads();loadGroups();rtStart();loadCfg();
 try{if(window.pushOn&&window.Notification&&Notification.permission==='granted')pushOn(true)}catch(e){}
 if(W.tab==='updates')loadUpdates();
 clearInterval(W.timers.list);clearInterval(W.timers.poll);
 W.timers.list=setInterval(function(){if(!document.hidden&&!W.rtOK)loadThreads()},6000);
 W.timers.poll=setInterval(function(){if(W.peer&&!document.hidden)loadMsgs(true)},8000);
}
function loadCfg(){
 GA.rpc('c_settings').then(function(c){W.cfg=c||{};if(window.applyCfg)applyCfg()}).catch(function(){});
 GA.rpc('c_assistant').then(function(a){W.assist=a||null}).catch(function(){});
}
function logout(){GA.logout().then(function(){location.reload()})}

/* mobile viewport: keep the composer above the keyboard */
(function(){
 function fit(){var vv=window.visualViewport;var h=vv?vv.height:window.innerHeight;document.documentElement.style.setProperty('--vvh',h+'px')}
 fit();
 window.addEventListener('resize',fit);
 window.addEventListener('orientationchange',function(){setTimeout(fit,320)});
 if(window.visualViewport){
  window.visualViewport.addEventListener('resize',function(){fit();scrollBottom()});
  window.visualViewport.addEventListener('scroll',fit);
 }
})();

/* service worker */
try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}

/* paint the static chrome icons */
function paintChrome(){
 var map={bSearch:'search',bNew:'plus',bMenu:'more',bEmoji:'smile',bAttach:'attach',back:'back',ovBack:'back',lbClose:'close',lbDl:'out'};
 for(var id in map){var el=$(id);if(el&&!el.firstChild)el.innerHTML=ic(map[id])}
}
paintChrome();

/* start */
try{boot()}catch(e){document.getElementById("boot").textContent="خطأ: "+e.message}
