/* Wavo web 2.0 - groups, statuses, new chat, starred, search */

/* ---------- header buttons ---------- */
$('bNew').onclick=function(){newChatSheet()};
$('bMenu').onclick=function(){mainMenu()};
$('bSearch').onclick=function(){globalSearch()};

function people(cb){
 GA.rpc('c_people').then(function(rows){cb(rows||[])}).catch(function(){toast('مش قادر أجيب الناس')});
}
function newChatSheet(){
 people(function(rows){
  var h='<div class="hd">محادثة جديدة</div>';
  h+='<div class="it" data-ic="plus" data-k="__group">'+ic('plus')+'<span>جروب جديد</span></div>';
  h+='<div class="it" data-ic="chart" data-k="__list">'+ic('chart')+'<span>قائمة بث</span></div>';
  rows.forEach(function(p){
   h+='<div class="it" data-ic="user" data-k="'+esc(p.id)+'" data-nm="'+esc(p.name)+'">'+ic('user')+'<span>'+esc(p.name)+' · '+esc(ph(p.phone))+'</span></div>';
  });
  sheet(h);
  bindSheetItems($('shBody'),function(k,el){
   if(k==='__group')return newGroupFlow();
   if(k==='__list')return listsScreen();
   openChat({id:k,name:el.querySelector('span').textContent.split(' · ')[0]});
  });
 });
}

/* ---------- groups ---------- */
function newGroupFlow(){
 people(function(rows){
  var h='<div class="hd">جروب جديد</div><input id="gname" placeholder="اسم الجروب">';
  h+='<div class="hd2">اختار الأعضاء</div>';
  rows.forEach(function(p){
   h+='<div class="row2" data-pick="'+esc(p.id)+'"><div class="av xs">'+esc(ini(p.name))+'</div><span>'+esc(p.name)+'</span><div class="sw" data-sw="1"></div></div>';
  });
  h+='<div class="btn" id="gok">إنشاء الجروب</div>';
  sheet(h);
  var picked={};
  [].forEach.call($('shBody').querySelectorAll('[data-pick]'),function(r){
   r.onclick=function(){
    var id=r.getAttribute('data-pick');var sw=r.querySelector('[data-sw]');
    if(picked[id]){delete picked[id];sw.classList.remove('on')}else{picked[id]=1;sw.classList.add('on')}
   };
  });
  $('gok').onclick=function(){
   var nm=$('gname').value.trim();
   if(nm.length<2){toast('اكتب اسم الجروب');return}
   var ids=Object.keys(picked);
   if(!ids.length){toast('اختار عضو واحد على الأقل');return}
   $('gok').textContent='بينشئ...';
   GA.rpc('c_gcreate',{p_name:nm,p_members:ids}).then(function(gid){
    closeSheet();toast('الجروب اتعمل');
    loadGroups();setTab('groups');
    if(gid)openChat({gid:gid,name:nm});
   }).catch(function(){toast('مش قادر أعمل الجروب');$('gok').textContent='إنشاء الجروب'});
  };
 });
}
function openGroupInfo(gid){
 if(!gid)return;
 GA.rpc('c_ginfo',{p_gid:gid}).then(function(rows){
  var g=(rows&&rows[0])||{};
  GA.rpc('c_gmembers',{p_gid:gid}).then(function(mem){
   var members=mem||[];
   var isAdmin=g.my_role==='admin'||g.my_role==='owner';
   var h='<div class="sh">';
   h+='<div class="row2" style="flex-direction:column;align-items:center;padding:16px">'
    +'<div class="av" style="width:84px;height:84px;flex:0 0 84px;font-size:32px">'+esc(ini(g.name))+'</div>'
    +'<div style="font-size:19px;font-weight:700;margin-top:10px">'+esc(g.name||'')+'</div>'
    +'<div class="hd2" style="text-align:center">'+esc(g.descr||'')+'</div></div>';
   h+='<div class="hd">الأعضاء ('+members.length+')</div>';
   members.forEach(function(m){
    h+='<div class="row2"><div class="av xs">'+esc(ini(m.name))+'</div><span>'+esc(m.name)+'</span>'
     +'<span style="margin-inline-start:auto;font-size:12px;color:var(--dim)">'+esc(m.role==='admin'||m.role==='owner'?'مشرف':'عضو')+'</span>'
     +(isAdmin&&m.id!==W.me.id?'<button data-kick="'+esc(m.id)+'" style="margin-inline-start:8px;color:#ff6b6b;font-size:12px">إزالة</button>':'')
     +(g.my_role==='owner'&&m.id!==W.me.id&&m.role!=='owner'?'<button data-role="'+esc(m.id)+'" data-r="'+(m.role==='admin'?'member':'admin')+'" style="margin-inline-start:8px;color:var(--accent);font-size:12px">'+(m.role==='admin'?'شيل الإشراف':'خليه مشرف')+'</button>':'')+'</div>';
   });
   if(isAdmin)h+='<div class="it" data-ic="plus" data-k="add">'+ic('plus')+'<span>إضافة أعضاء</span></div>';
   h+='<div class="it" data-ic="fwd" data-k="invite">'+ic('fwd')+'<span>لينك دعوة</span></div>';
   if(isAdmin)h+='<div class="it" data-ic="gear" data-k="rename">'+ic('gear')+'<span>تغيير اسم الجروب</span></div>';
   if(isAdmin)h+='<div class="it" data-ic="lock" data-k="perms">'+ic('lock')+'<span>الصلاحيات</span></div>';
   h+='<div class="it red" data-ic="out" data-k="leave">'+ic('out')+'<span>خروج من الجروب</span></div>';
   h+='</div>';
   overlay('معلومات الجروب',h);
   var body=$('ovBody');
   [].forEach.call(body.querySelectorAll('[data-role]'),function(b){
    b.onclick=function(){
     GA.rpc('c_grole',{p_gid:gid,p_uid:b.getAttribute('data-role'),p_role:b.getAttribute('data-r')})
      .then(function(){toast('اتغير');closeOverlay();openGroupInfo(gid)}).catch(function(){toast('مش قادر')});
    };
   });
   [].forEach.call(body.querySelectorAll('[data-kick]'),function(b){
    b.onclick=function(){
     GA.rpc('c_gkick',{p_gid:gid,p_uid:b.getAttribute('data-kick')}).then(function(){toast('اتشال');closeOverlay();openGroupInfo(gid)}).catch(function(){toast('مش قادر')});
    };
   });
   [].forEach.call(body.querySelectorAll('[data-k]'),function(el){
    el.onclick=function(){
     var k=el.getAttribute('data-k');
     if(k==='add')addMembers(gid);
     else if(k==='invite')GA.rpc('c_ginvite',{p_gid:gid}).then(function(t){
      var link=location.origin+location.pathname+'?g='+encodeURIComponent(t||'');
      overlay('لينك الدعوة','<div class="sh"><div class="hd2">ابعت اللينك ده لأي حد عايز يخش الجروب</div><input id="inv" readonly value="'+esc(link)+'"><div class="btn" id="cp">انسخ</div></div>');
      $('cp').onclick=function(){copyText(link)};
     }).catch(function(){toast('مش قادر أجيب اللينك')});
     else if(k==='perms')permsScreen(gid,g);
     else if(k==='rename'){
      overlay('اسم الجروب','<div class="sh"><input id="gn2" value="'+esc(g.name||'')+'"><div class="btn" id="gnok">حفظ</div></div>');
      $('gnok').onclick=function(){
       var v=$('gn2').value.trim();if(!v)return;
       GA.rpc('c_gset',{p_gid:gid,p_field:'name',p_val:v}).then(function(){closeOverlay();toast('اتغير');loadGroups()}).catch(function(){toast('مش قادر')});
      };
     }
     else if(k==='leave'){
      GA.rpc('c_gleave',{p_gid:gid}).then(function(){closeOverlay();closeChat();loadGroups();toast('خرجت من الجروب')}).catch(function(){toast('مش قادر')});
     }
    };
   });
  });
 }).catch(function(){toast('مش قادر أجيب معلومات الجروب')});
}

/* ---------- group permissions ---------- */
function permLabel(v){return v==='admins'?'المشرفين بس':'الكل'}
function permsScreen(gid,g){
 var fields=[['perm_send','مين يقدر يبعت رسايل'],['perm_edit','مين يقدر يعدّل معلومات الجروب'],['perm_add','مين يقدر يضيف أعضاء']];
 function paint(){
  var h='<div class="sh">';
  fields.forEach(function(f){
   var v=g[f[0]]||'all';
   h+='<div class="row2" data-f="'+f[0]+'"><span>'+esc(f[1])+'</span>'
    +'<span style="margin-inline-start:auto;color:var(--accent);font-size:13px">'+esc(permLabel(v))+'</span></div>';
  });
  h+='<div class="hd2" style="padding:12px">دوس على أي بند عشان تغيّره</div></div>';
  overlay('الصلاحيات',h);
  [].forEach.call($('ovBody').querySelectorAll('[data-f]'),function(r){
   r.onclick=function(){
    var f=r.getAttribute('data-f');
    var nv=(g[f]==='admins')?'all':'admins';
    GA.rpc('c_gset',{p_gid:gid,p_field:f,p_val:nv}).then(function(){g[f]=nv;paint();toast('اتغير')}).catch(function(){toast('مش قادر')});
   };
  });
 }
 paint();
}
window.permsScreen=permsScreen;

function addMembers(gid){
 GA.rpc('c_gmembers',{p_gid:gid}).then(function(mem){
  var inGroup={};(mem||[]).forEach(function(m){inGroup[m.id]=1});
  people(function(rows){
   rows=(rows||[]).filter(function(p){return !inGroup[p.id]});
   var h='<div class="hd">إضافة أعضاء</div>'
    +'<div class="srch"><input id="msearch" placeholder="دوّر بالاسم"></div>'
    +'<div id="mlist"></div>'
    +'<div class="btn" id="adok">إضافة</div>';
   sheet(h);
   var picked={};
   function paint(){
    var q=($('msearch').value||'').trim().toLowerCase();
    var list=rows.filter(function(p){return !q||String(p.name||'').toLowerCase().indexOf(q)>=0});
    $('mlist').innerHTML=list.length?list.map(function(p){
     return '<div class="row2" data-pick="'+esc(p.id)+'"><div class="av xs">'+esc(ini(p.name))+'</div><span>'+esc(p.name||'')+'</span>'
      +'<div class="sw'+(picked[p.id]?' on':'')+'" data-sw="1"></div></div>';
    }).join(''):'<div class="hd2">مفيش حد بالاسم ده</div>';
    [].forEach.call($('mlist').querySelectorAll('[data-pick]'),function(r){
     r.onclick=function(){var id=r.getAttribute('data-pick');var sw=r.querySelector('[data-sw]');
      if(picked[id]){delete picked[id];sw.classList.remove('on')}else{picked[id]=1;sw.classList.add('on')}};
    });
   }
   paint();
   $('msearch').addEventListener('input',paint);
   $('adok').onclick=function(){
    var ids=Object.keys(picked);if(!ids.length)return closeSheet();
    GA.rpc('c_gadd',{p_gid:gid,p_members:ids}).then(function(n){closeSheet();toast('اتضافوا');openGroupInfo(gid)}).catch(function(){toast('مش قادر')});
   };
  });
 }).catch(function(){toast('مش قادر')});
}

/* ---------- statuses ---------- */
function loadUpdates(){GA.rpc('c_status_feed').then(function(rows){W.updates=rows||[];if(W.tab==='updates')renderUpdates()}).catch(function(){})}
function renderUpdates(){
 var wrap=$('updWrap');if(!wrap)return;
 var h='<div class="row" data-k="new" style="height:64px"><div class="av"><span style="font-size:24px;color:var(--accent)">+</span></div>'
  +'<div class="txt"><div class="nm">إضافة تحديث</div><div class="lb"><span class="t">نص أو صورة، بيختفي بعد 24 ساعة</span></div></div></div>';
 var by={};
 (W.updates||[]).forEach(function(s){(by[s.owner]=by[s.owner]||[]).push(s)});
 Object.keys(by).forEach(function(o){
  var list=by[o],first=list[0];
  var unseen=list.filter(function(s){return !s.mine&&!s.seen}).length;
  h+='<div class="row" data-owner="'+esc(o)+'"><div class="av" style="border:2px solid '+(unseen?'var(--accent2)':'var(--line)')+'">'+esc(ini(first.name))+'</div>'
   +'<div class="txt"><div class="top"><div class="nm">'+esc(first.mine?'تحديثاتي':first.name)+'</div><div class="tm">'+esc(daylbl(first.at))+'</div></div>'
   +'<div class="lb"><span class="t">'+list.length+' تحديث · '+esc(Number(first.viewers||0))+' شافوا</span></div></div></div>';
 });
 wrap.innerHTML=h;
 [].forEach.call(wrap.querySelectorAll('[data-k="new"]'),function(r){r.onclick=function(){statusCompose()}});
 [].forEach.call(wrap.querySelectorAll('[data-owner]'),function(r){
  r.onclick=function(){openStatusViewer(by[r.getAttribute('data-owner')]||[],0)};
 });
}
var STBG='g2';
function statusCompose(){
 STBG='g2';
 sheet('<div class="hd">تحديث جديد</div>'
  +'<div id="stprev" class="stprev" style="background:'+bgFor('g2')+'"><textarea id="stx" rows="3" placeholder="اكتب حاجة..."></textarea></div>'
  +'<div class="bgrow">'
  +'<button type="button" class="bgsw" data-bg="g1" style="background:'+bgFor('g1')+'"></button>'
  +'<button type="button" class="bgsw on" data-bg="g2" style="background:'+bgFor('g2')+'"></button>'
  +'<button type="button" class="bgsw" data-bg="g3" style="background:'+bgFor('g3')+'"></button>'
  +'<button type="button" class="bgsw" data-bg="g4" style="background:'+bgFor('g4')+'"></button>'
  +'</div>'
  +'<div class="it" data-ic="cam" data-k="img">'+ic('cam')+'<span>أو صورة من الجهاز</span></div>'
  +'<div class="btn" id="stok">نشر التحديث</div>');
 [].forEach.call($('shBody').querySelectorAll('.bgsw'),function(b){
  b.onclick=function(){
   STBG=b.getAttribute('data-bg');
   $('stprev').style.background=bgFor(STBG);
   [].forEach.call($('shBody').querySelectorAll('.bgsw'),function(x){x.classList.toggle('on',x===b)});
  };
 });
 $('stok').onclick=function(){
  var t=$('stx').value.trim();if(!t){toast('اكتب حاجة');return}
  GA.rpc('c_status_post',{p_kind:'text',p_body:t,p_bg:STBG}).then(function(){closeSheet();toast('اتنشر');loadUpdates()}).catch(function(){toast('مش قادر أنشر')});
 };
 bindSheetItems($('shBody'),function(k){
  if(k==='img')pickStatusImage();
 });
}
function pickStatusImage(){
 var inp=document.createElement('input');inp.type='file';inp.accept='image/*';
 inp.onchange=function(){
  var f=inp.files&&inp.files[0];if(!f)return;
  compressImage(f,1600).then(function(g){
   var path=newPath(g);
   upload(g,path).then(function(){
    return GA.rpc('c_status_post',{p_kind:'img',p_body:'',p_path:path,p_mime:g.type||'image/jpeg',p_bg:'g1'});
   }).then(function(){toast('اتنشر');loadUpdates()}).catch(function(){toast('مش قادر أنشر الصورة')});
  });
 };
 inp.click();
}
function openStatusViewer(list,idx){
 if(!list||!list.length)return;
 idx=idx||0;
 var s=list[idx];
 var h='<div style="position:relative;flex:1;display:flex;flex-direction:column;background:'+bgFor(s.bg)+';padding:16px">'
  +'<div style="display:flex;gap:4px;margin-bottom:10px">';
 for(var i=0;i<list.length;i++)h+='<span style="flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,'+(i<=idx?'.95':'.3')+')"></span>';
 h+='</div><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">'
  +'<div class="av xs">'+esc(ini(s.name))+'</div><div style="font-weight:700">'+esc(s.mine?'تحديثك':s.name)+'</div>'
  +'<div style="margin-inline-start:auto;font-size:12px;opacity:.8">'+esc(daylbl(s.at))+'</div></div>';
 if(s.kind==='img')h+='<div style="flex:1;display:flex;align-items:center;justify-content:center"><img id="stimg" style="max-width:100%;max-height:100%;border-radius:10px" alt=""></div>';
 else h+='<div style="flex:1;display:flex;align-items:center;justify-content:center;font-size:22px;line-height:1.6;text-align:center;white-space:pre-wrap">'+esc(s.body||'')+'</div>';
 h+='<div style="display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:14px">'
  +'<span style="font-size:12px;opacity:.85">'+esc(Number(s.viewers||0))+' شافوا</span>'
  +(s.mine?'<button id="stvw" style="color:#fff;font-size:13px">مين شاف ('+esc(Number(s.viewers||0))+')</button><button id="stdel" style="color:#ffb4a8;font-size:13px">حذف</button>':'<button id="stnext" style="color:#fff;font-size:13px">التالي</button>')
  +'</div></div>';
 overlay('',h);
 if(s.kind==='img'&&s.media_path)srcFor(s.media_path).then(function(u){var im=$('stimg');if(im)im.src=u}).catch(function(){});
 if(!s.mine)GA.rpc('c_status_seen',{p_id:s.id}).catch(function(){});
 var nx=$('stnext');if(nx)nx.onclick=function(){closeOverlay();if(idx+1<list.length)openStatusViewer(list,idx+1)};
 var vw=$('stvw');if(vw)vw.onclick=function(){
  GA.rpc('c_status_viewers',{p_id:s.id}).then(function(rows){
   rows=rows||[];
   var h2='<div class="sh">'+(rows.length?rows.map(function(v){
    return '<div class="row2"><div class="av xs">'+esc(ini(v.name))+'</div><span>'+esc(v.name||'')+'</span>'
     +'<span style="margin-inline-start:auto;font-size:12px;color:var(--dim)">'+esc(hhmm(v.at))+'</span></div>';
   }).join(''):'<div class="hd2">لسه محدش شاف التحديث</div>')+'</div>';
   overlay('مين شاف',h2);
  }).catch(function(){toast('مش قادر')});
 };
 var dl=$('stdel');if(dl)dl.onclick=function(){GA.rpc('c_status_del',{p_id:s.id}).then(function(){closeOverlay();loadUpdates()}).catch(function(){toast('مش قادر')})};
}
function bgFor(b){
 if(b==='g2')return 'linear-gradient(160deg,#1f4037,#0b141a)';
 if(b==='g3')return 'linear-gradient(160deg,#3a1c71,#0b141a)';
 if(b==='g4')return 'linear-gradient(160deg,#6d3b00,#0b141a)';
 return 'linear-gradient(160deg,#0f3d3e,#0b141a)';
}

/* ---------- starred ---------- */
function starredScreen(){
 GA.rpc('c_starred').then(function(rows){
  var h='<div class="sh">';
  if(!(rows||[]).length)h+='<div class="hd2">مفيش رسايل متحفظة</div>';
  (rows||[]).forEach(function(r){
   h+='<div class="ir" data-star="'+esc(r.id)+'" data-peer="'+esc(r.peer_id||'')+'" data-nm="'+esc(r.peer_name||'')+'">'
    +'<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">'+esc(previewOf(r.body,r.kind))+'</span>'
    +'<b style="font-size:11px;color:var(--dim)">'+esc(r.peer_name||'')+'</b></div>';
  });
  h+='</div>';
  overlay('الرسايل المحفوظة',h);
  [].forEach.call($('ovBody').querySelectorAll('[data-star]'),function(el){
   el.onclick=function(){
    var pid=el.getAttribute('data-peer'),nm=el.getAttribute('data-nm');
    closeOverlay();
    if(pid)openChat({id:pid,name:nm||''});
   };
  });
 }).catch(function(){toast('مش قادر')});
}

/* ---------- global search ---------- */
function globalSearch(){
 var TABS=[['all','الكل'],['dm','محادثات'],['group','جروبات'],['media','صور وملفات'],['link','روابط']];
 var tab='all', rows=[], q='';
 var h='<div class="hd">بحث</div><div class="srch"><input id="gsq" placeholder="اكتب كلمة أو اسم"></div>'
  +'<div class="gtabs">'+TABS.map(function(t){return '<button type="button" class="gtab'+(t[0]==='all'?' on':'')+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>'
  +'<div id="gsr"><div class="hd2">اكتب حاجة عشان تدور في كل محادثاتك</div></div>';
 sheet(h);
 var timer=0;
 function matchTab(x){
  if(tab==='all')return true;
  if(tab==='dm'||tab==='group')return x.scope===tab;
  var k=String(x.mkind||'msg');
  if(tab==='media')return k!=='msg';
  if(tab==='link')return k==='msg'&&/https?:\/\//i.test(String(x.body||''));
  return true;
 }
 function snippet(x){
  var b=String(x.body||'');
  if(!b&&String(x.mkind||'')!=='msg')return '['+(String(x.mkind)==='img'?'صورة':(String(x.mkind)==='voice'?'رسالة صوتية':(String(x.mkind)==='sticker'?'ملصق':'ملف')))+']';
  return previewOf(b,x.mkind);
 }
 function paint(){
  var list=rows.filter(matchTab);
  var box=$('gsr');
  if(!box)return;
  if(!q){box.innerHTML='<div class="hd2">اكتب حاجة عشان تدور في كل محادثاتك</div>';return}
  if(!list.length){box.innerHTML='<div class="hd2">مفيش نتايج</div>';return}
  box.innerHTML=list.map(function(x,i){
   return '<div class="it gsres" data-i="'+i+'">'+ic(x.scope==='group'?'user':'chat')+'<span>'+esc(x.name||'')
    +'<br><small style="color:var(--dim);font-size:12px">'+esc(snippet(x))+' · '+esc(daylbl(x.at))+'</small></span></div>';
  }).join('');
  [].forEach.call(box.querySelectorAll('[data-i]'),function(el){
   el.onclick=function(){
    var x=list[Number(el.getAttribute('data-i'))];
    if(!x)return;
    closeSheet();
    var p=x.scope==='group'?{gid:x.gid,name:x.name}:{id:x.peer,name:x.name};
    openChat(p);
    setTimeout(function(){try{jumpTo(Number(x.msg_id))}catch(e){}},1600);
   };
  });
 }
 function run(){
  var v=($('gsq')?$('gsq').value:'').trim();
  q=v;
  if(v.length<1){rows=[];paint();return}
  GA.rpc('c_search_all',{p_q:v}).then(function(r){rows=Array.isArray(r)?r:[];paint()}).catch(function(){rows=[];paint()});
 }
 $('gsq').addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(run,350)});
 [].forEach.call($('shBody').querySelectorAll('.gtab'),function(b){
  b.onclick=function(){
   tab=b.getAttribute('data-t');
   [].forEach.call($('shBody').querySelectorAll('.gtab'),function(x){x.classList.toggle('on',x===b)});
   paint();
  };
 });
}

function mainMenu(){
 var h='<div class="hd">ويفو</div>';
 h+='<div class="it" data-ic="star" data-k="starred">'+ic('star')+'<span>الرسايل المحفوظة</span></div>';
 h+='<div class="it" data-ic="chart" data-k="lists">'+ic('chart')+'<span>قوائم البث</span></div>';
 h+='<div class="it" data-ic="smile" data-k="packs">'+ic('smile')+'<span>الملصقات</span></div>';
 h+='<div class="it" data-ic="gear" data-k="settings">'+ic('gear')+'<span>الإعدادات</span></div>';
 sheet(h);
 bindSheetItems($('shBody'),function(k){
  if(k==='starred')starredScreen();
  else if(k==='lists')listsScreen();
  else if(k==='packs')packsScreen();
  else if(k==='settings')settingsScreen();
 });
}

/* join a group from an invite link (?g=token) */
(function(){
 try{
  var q=location.search.match(/[?&]g=([^&]+)/);
  if(!q)return;
  var tok=decodeURIComponent(q[1]);
  if(!tok||!GA.get())return;
  GA.rpc('c_gjoin',{p_token:tok}).then(function(gid){
   toast('دخلت الجروب');
   try{history.replaceState(null,'',location.pathname)}catch(e){}
   loadGroups();setTab('groups');
   if(gid)openChat({gid:gid,name:''});
  }).catch(function(){toast('لينك الدعوة مش صالح')});
 }catch(e){}
})();
